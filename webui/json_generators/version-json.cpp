#include <cstdio>
#include <version.hpp>

int main ( int argc, char * argv [ ] ) {
	if ( argc != 2 ) {
		fprintf ( stderr, "WebUI version not specified.\n" );
		return ( 1 );
	}
	printf ( "{\"version\": { \"alt\": \"%s\", \"webui\": \"%s\" } }\n", ALIB_VERSION, argv [ 1 ] );
	return 0;
}
