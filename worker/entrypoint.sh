if [ -z "$ALT_WORKER_SERVER" ]; then
	echo "ALT_WORKER_SERVER env var unspecified" >&2
	exit 1
fi
if [ -z "$ALT_WORKER_TIMEOUT" ]; then
	ALT_WORKER_TIMEOUT=15000
fi
if [ -z "$ALT_WORKER_DEBUG" ]; then
  DEBUG_OPTIONS="--log-level 5"
else
  DEBUG_OPTIONS=""
fi

/usr/local/bin/alt-webui-worker tcp://"${ALT_WORKER_SERVER}" /usr/local/bin/alt-webui-worker-evaluator "$ALT_WORKER_TIMEOUT" $DEBUG_OPTIONS
