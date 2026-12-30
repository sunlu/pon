// SPDX-License-Identifier: Apache-2.0

'use strict';
'require form';
'require fs';
'require network';
'require uci';
'require ui';
'require view';

function validateIfname(sectionId, value) {
	if (!/^[A-Za-z0-9_.:-]{1,15}$/.test(value || ''))
		return _('Use a Linux network device name containing at most 15 characters.');

	return true;
}

function validateUrl(sectionId, value) {
	if (!/^https?:\/\/[^\s]+$/.test(value || ''))
		return _('Enter a complete http:// or https:// URL.');

	return true;
}

var DEFAULT_AUTH_SERVER = 'http://222.246.132.231:8298';
var DEFAULT_EPG_SERVER = 'http://10.255.9.200/IPTV_EPG/Channel/GetChannelsList';

var DEFAULT_CONFIG =
	"config iptv 'config'\n" +
	"\toption enabled '0'\n" +
	"\toption uplink 'pon0'\n" +
	"\toption name 'itv'\n" +
	"\toption service_vid '45'\n" +
	"\toption priority '3'\n" +
	"\toption mcast_vid '47'\n" +
	"\toption igmp_vid 'mcast'\n" +
	"\toption macaddr ''\n" +
	"\toption mtu '1500'\n" +
	"\toption account ''\n" +
	"\toption password ''\n" +
	"\toption serial ''\n" +
	"\toption auth_server '" + DEFAULT_AUTH_SERVER + "'\n" +
	"\toption epg_server '" + DEFAULT_EPG_SERVER + "'\n";

return view.extend({
	load: function() {
		return Promise.all([
			fs.list('/etc/config').then(function(reply) {
				var entries = (reply && reply.entries) || [];

				if (!entries.some(function(e) { return e.name == 'iptv'; }))
					return fs.write('/etc/config/iptv', DEFAULT_CONFIG);
			}).then(function() {
				uci.unload('iptv');
				return uci.load('iptv');
			}).then(function() {
				if (!uci.get('iptv', 'config'))
					uci.add('iptv', 'iptv', 'config');
			}).catch(function() {
				/* The file/ACL may be unavailable; keep the page usable
				 * and let the form create the section client-side. */
				uci.unload('iptv');
				return uci.load('iptv').catch(function() {
					uci.add('iptv', 'iptv', 'config');
				});
			}),
			network.getDevices().catch(function() { return []; })
		]);
	},

	handleSaveApply: function(ev, mode) {
		return this.super('handleSaveApply', [ev, mode]).then(function() {
			return fs.exec('/usr/libexec/iptv-apply', [ 'apply' ]);
		}).then(function(res) {
			if (res && res.code != 0)
				throw new Error(res.stderr || res.stdout || _('Failed to apply IPTV configuration'));

			ui.addNotification(null, E('p', _('IPTV configuration applied.')), 'info');
		}).catch(function(err) {
			ui.addNotification(null, E('p', _('IPTV configuration failed: %s').format(err.message)), 'danger');
		});
	},

	render: function(data) {
		var devices = (data && data[1]) || [];
		var names = devices.map(function(dev) { return dev.getName(); });
		var m, s, o;

		m = new form.Map('iptv', _('IPTV'),
			_('Create an untagged IPTV device carrying the service and multicast VLANs over the uplink, and manage the IPTV PPPoE interface and playlist authentication settings.'));

		s = m.section(form.NamedSection, 'config', 'iptv');
		s.anonymous = true;
		s.addremove = false;

		o = s.option(form.Flag, 'enabled', _('Enable'));
		o.default = '0';
		o.rmempty = false;

		o = s.option(form.ListValue, 'uplink', _('Uplink device'),
			_('Network device carrying the operator VLANs, normally pon0.'));
		names.forEach(function(name) {
			if (name != 'lo')
				o.value(name);
		});

		var current = uci.get('iptv', 'config', 'uplink') || 'pon0';
		if (names.indexOf(current) < 0)
			o.value(current);
		o.default = 'pon0';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'name', _('Device name'),
			_('IPTV device name used by the managed network IPTV interface.'));
		o.default = 'itv';
		o.rmempty = false;
		o.validate = validateIfname;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'service_vid', _('Service VLAN'),
			_('Operator VLAN carrying IPTV unicast traffic.'));
		o.datatype = 'range(1,4094)';
		o.default = '45';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'priority', _('802.1p priority'),
			_('VLAN priority for all upstream IPTV traffic. Default: 3.'));
		o.datatype = 'range(0,7)';
		o.default = '3';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'mcast_vid', _('Multicast VLAN'),
			_('Operator VLAN carrying IPTV multicast traffic.'));
		o.datatype = 'range(1,4094)';
		o.default = '47';
		o.rmempty = false;
		o.depends('enabled', '1');
		o.validate = function(sectionId, value) {
			var serviceVid = this.section.formvalue(sectionId, 'service_vid');

			if (value && serviceVid && value === serviceVid)
				return _('The multicast VLAN must differ from the service VLAN.');

			return true;
		};

		o = s.option(form.ListValue, 'igmp_vid',
			_('Multicast control VLAN'),
			_('VLAN used for upstream IGMP/MLD control messages.'));
		o.value('mcast', _('Multicast VLAN'));
		o.value('service', _('Service VLAN'));
		o.default = 'mcast';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'mtu', _('MTU'),
			_('IPTV interface MTU. Default: 1500.'));
		o.datatype = 'range(576,1500)';
		o.default = '1500';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'account', _('IPTV account'),
			_('Used for IPTV PPPoE dial-up and playlist portal authentication.'));
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'password', _('IPTV password'),
			_('Used for IPTV PPPoE dial-up and playlist portal authentication.'));
		o.password = true;
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'macaddr', _('STB MAC address'),
			_('Used as the IPTV device MAC and for playlist portal authentication.'));
		o.datatype = 'macaddr';
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'serial', _('STB serial number'),
			_('Set-top box serial number (STBID) used by the playlist portal.'));
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'auth_server', _('Authentication server'),
			_('Portal authentication base URL, for example http://222.246.132.231:8298.'));
		o.default = DEFAULT_AUTH_SERVER;
		o.validate = validateUrl;
		o.rmempty = false;
		o.depends('enabled', '1');

		o = s.option(form.Value, 'epg_server', _('EPG server'),
			_('Channel list URL, for example http://10.255.9.200/IPTV_EPG/Channel/GetChannelsList.'));
		o.default = DEFAULT_EPG_SERVER;
		o.validate = validateUrl;
		o.rmempty = false;
		o.depends('enabled', '1');

		return m.render();
	}
});
