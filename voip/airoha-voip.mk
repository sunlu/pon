# SPDX-License-Identifier: GPL-2.0-only
#
# Shared source pin for the airoha-voip thin packages.

PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/sunlu/airoha-voip.git
PKG_SOURCE_VERSION:=f96a81bc80716f676d68b3b1181bb8b0257864ed
PKG_SOURCE_DATE:=2026-12-29
PKG_SOURCE_SUBDIR:=airoha-voip-2026.12.29~f96a81b
PKG_SOURCE:=airoha-voip-2026.12.29~f96a81b.tar.zst
PKG_MIRROR_HASH:=skip

define Extract/Voip
	$(STAGING_DIR_HOST)/bin/zstd -dc $(DL_DIR)/$(PKG_SOURCE) | \
		$(TAR) -x -C $(PKG_BUILD_DIR) --strip-components=$(1) $(2)
endef
