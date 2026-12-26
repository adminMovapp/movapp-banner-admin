/** @type {import('tailwindcss').Config} */
export default {
   content: ['./src/**/*.{astro,html,js,ts}'],
   theme: {
      extend: {
         colors: {
            purple_mv: '#8149E2',
            gray_mv: '#4A4A4A',
            greylight_mv: '#767676',
         },
         boxShadow: {
            card: '0 0 25px rgba(129, 73, 226, 0.12)',
         },
      },
   },
   plugins: [],
};
