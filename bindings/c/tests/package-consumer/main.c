#include <cimg2num.h>
#include <cimg2num/img2num_error_t.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#define WIDTH 64
#define HEIGHT 64

/**
 * @brief Makes a small image, converts it to SVG with Img2Num and prints the SVG.
 *
 * @return 0 when the SVG was printed, and 1 when Img2Num failed.
 */
int main(void) {
    /* Img2Num takes raw RGBA pixels: four bytes per pixel, row after row.
     * This image is an opaque gradient: red grows to the right and green downwards. */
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

    /* The library defaults, with one setting changed. */
    img2num_ImageToSvgConfig config = img2num_ImageToSvgConfig_default();
    config.kmeans.k = 8; /* number of colors in the SVG (default: 16) */

    /* img2num_image_to_svg runs the whole pipeline. It returns a string to release with free(),
     * or NULL on failure. It is GPU-backed, so linking it needs the Dawn inside Img2Num. */
    char* svg = img2num_image_to_svg(pixels, WIDTH, HEIGHT, &config);
    if (svg == NULL) {
        fprintf(stderr, "Img2Num failed: %s\n", img2num_get_last_error_message());
        return 1;
    }

    puts(svg);
    free(svg);
    return 0;
}
