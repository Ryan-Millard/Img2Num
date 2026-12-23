/* Bare consumer of the installed CImg2Num package (see issue #851). */
#include <cimg2num.h>
#include <cimg2num/img2num_error_t.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define WIDTH 64
#define HEIGHT 64

int main(void) {
    /* Opaque RGBA gradient */
    static uint8_t pixels[WIDTH * HEIGHT * 4];
    for (int y = 0; y < HEIGHT; ++y) {
        for (int x = 0; x < WIDTH; ++x) {
            uint8_t* pixel = &pixels[(y * WIDTH + x) * 4];
            pixel[0] = (uint8_t)(x * 4);
            pixel[1] = (uint8_t)(y * 4);
            pixel[2] = 255;
            pixel[3] = 255;
        }
    }

    img2num_ImageToSvgConfig config = img2num_ImageToSvgConfig_default();
    char* svg = img2num_image_to_svg(pixels, WIDTH, HEIGHT, &config);
    if (svg == NULL) {
        fprintf(stderr, "Img2Num failed: %s\n", img2num_get_last_error_message());
        return 1;
    }

    printf("img2num_image_to_svg returned %zu bytes\n", strlen(svg));
    free(svg);
    return 0;
}
