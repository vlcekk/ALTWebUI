set(ENV{PKG_CONFIG_PATH} "/usr/local/lib/pkgconfig")

find_package(PkgConfig REQUIRED)
pkg_check_modules(ACTIVEMQ-CPP REQUIRED activemq-cpp)

include(FindPackageHandleStandardArgs)
find_package_handle_standard_args(ACTIVEMQ-CPP DEFAULT_MSG 
  ACTIVEMQ-CPP_INCLUDE_DIRS
  ACTIVEMQ-CPP_LIBRARIES
)

mark_as_advanced(
  ACTIVEMQ-CPP_INCLUDE_DIRS
  ACTIVEMQ-CPP_LIBRARIES
)