// @run with ^js/deli/|^js/deli\.js$|^js/data/deli\.js$|^js/render\.js$|^js/cars/|^tests/lib/(avto-cel|deli-geo)\.js$
// deli-vidni.test.js for the vehicles with a kit, second half: every part fitted on a mount changes the car
process.argv[2] = '3';
require('./deli-vidni.test.js');
