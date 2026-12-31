# SPDX-License-Identifier: Apache-2.0

include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI IPTV configuration
LUCI_DEPENDS:=+luci-base +kmod-iptv +iptv-auth +rtp2httpd +wget-ssl +ip-full
LUCI_PKGARCH:=all

PKG_VERSION:=0.3.0
PKG_RELEASE:=1
PKG_PO_VERSION:=0.3.0
PKG_LICENSE:=Apache-2.0

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
