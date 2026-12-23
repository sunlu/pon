# SPDX-License-Identifier: GPL-2.0-only
#
# Shared source pin for the airoha-voip thin packages.

PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/cc201008/airoha-voip.git
PKG_SOURCE_VERSION:=e1c35ee1d4474ffc04f1d4f66f5ca4d79910507c
PKG_SOURCE_DATE:=2026-12-23
PKG_SOURCE_SUBDIR:=airoha-voip-2026.12.23~e1c35ee
PKG_SOURCE:=airoha-voip-2026.12.23~e1c35ee.tar.zst
PKG_MIRROR_HASH:=skip

define Extract/Voip
	$(STAGING_DIR_HOST)/bin/zstd -dc $(DL_DIR)/$(PKG_SOURCE) | \
		$(TAR) -x -C $(PKG_BUILD_DIR) --strip-components=$(1) $(2)
endef
