if [ -z "$ALT_WORKER_SERVER" ]; then
	echo "ALT_WORKER_SERVER env var unspecified" >&2
	exit 1
fi
if [ -z "$ALT_WORKER_TIMEOUT" ]; then
	ALT_WORKER_TIMEOUT=15000
fi

/app/alib_web_worker failover:tcp://"${ALT_WORKER_SERVER}" "$ALT_WORKER_TIMEOUT"
