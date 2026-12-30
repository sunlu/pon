# SPDX-License-Identifier: Apache-2.0

include $(TOPDIR)/rules.mk

PKG_NAME:=iptv-auth
PKG_VERSION:=1.0.0
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0

PKG_BUILD_DIR:=$(BUILD_DIR)/$(PKG_NAME)

include $(INCLUDE_DIR)/package.mk

define Package/iptv-auth
  SECTION:=net
  CATEGORY:=Network
  TITLE:=IPTV portal Authenticator generator
  DEPENDS:=+libopenssl
endef

define Package/iptv-auth/description
 Generates the China Telecom CTC 3DES Authenticator used by the IPTV
 playlist portal login.
endef

define Build/Compile
	$(TARGET_CC) $(TARGET_CFLAGS) $(TARGET_CPPFLAGS) \
		-I$(STAGING_DIR)/usr/include \
		-o $(PKG_BUILD_DIR)/iptv-auth $(CURDIR)/src/iptv_auth_tool.c \
		$(TARGET_LDFLAGS) -L$(STAGING_DIR)/usr/lib -lcrypto
endef

define Package/iptv-auth/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/iptv-auth $(1)/usr/bin/iptv-auth
endef

$(eval $(call BuildPackage,iptv-auth))
