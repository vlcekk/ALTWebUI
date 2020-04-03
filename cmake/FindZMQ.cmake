find_path(ZMQ_INCLUDE_DIR zmq.h)
find_library(ZMQ_LIBRARIES libzmq.so)

include(FindPackageHandleStandardArgs)
find_package_handle_standard_args(ZMQ DEFAULT_MSG
        ZMQ_INCLUDE_DIR ZMQ_LIBRARIES)

if(NOT ZMQ_FOUND)
    message(FATAL_ERROR "libzmq missing" )
endif(NOT ZMQ_FOUND)

mark_as_advanced(
        ZMQ_INCLUDE_DIR
        ZMQ_LIBRARIES
)