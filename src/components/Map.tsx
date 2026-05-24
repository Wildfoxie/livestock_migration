import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Herd, MigrationCorridor, MapSettings, Highway, NavigationState } from '../types';
import { Footprints, Info, ChevronRight, MapPin, Gauge, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { LIVESTOCK_ROUTE, NAV_ROUTE } from '../data/mockData';

interface MapProps {
  herds: Herd[];
  corridors: MigrationCorridor[];
  highways: Highway[];
  settings: MapSettings;
  navigation: NavigationState;
  livestockProgress: number;
  conflictProgress: number;
  onSelection: (herd: Herd | null) => void;
}

// Fix for default marker icons in Leaflet with React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const herdIcon = (type: string) => L.divIcon({
  html: `<div class="bg-white p-2 rounded-full shadow-lg border-2 border-orange-500 text-orange-500 animate-pulse">
          <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px "
	 viewBox="0 0 428.348 428.348" style="enable-background:new 0 0 428.348 428.348;" xml:space="preserve" width="16" height="16">
<g>
	<g>
		<g>
			<rect x="124.926" y="315.896" style="fill:#5C6670;" width="21.807" height="40.332"/>
			<rect x="124.926" y="356.228" style="fill:#2D3740;" width="21.807" height="8.666"/>
		</g>
		<path style="fill:#C8C9C9;" d="M104.387,258.125c0-17.365,14.078-31.441,31.443-31.441s31.441,14.076,31.441,31.441v37.232
			c0,17.365-14.076,31.441-31.441,31.441s-31.443-14.076-31.443-31.441V258.125z"/>
	</g>
	<g>
		<g>
			<rect x="280.49" y="315.896" style="fill:#5C6670;" width="21.807" height="40.332"/>
			<rect x="280.49" y="356.228" style="fill:#2D3740;" width="21.807" height="8.666"/>
		</g>
		<path style="fill:#C8C9C9;" d="M259.951,258.125c0-17.365,14.078-31.441,31.443-31.441s31.441,14.076,31.441,31.441v37.232
			c0,17.365-14.076,31.441-31.441,31.441s-31.443-14.076-31.443-31.441V258.125z"/>
	</g>
	<g>
		<g>
			<rect x="85.367" y="315.896" style="fill:#7D868C;" width="21.807" height="40.332"/>
			<rect x="85.367" y="356.228" style="fill:#333E48;" width="21.807" height="8.666"/>
		</g>
		<path style="fill:#DADBDC;" d="M64.828,258.125c0-17.365,14.077-31.441,31.442-31.441s31.442,14.076,31.442,31.441v37.232
			c0,17.365-14.077,31.441-31.442,31.441s-31.442-14.076-31.442-31.441V258.125z"/>
	</g>
	<g>
		<g>
			<rect x="240.932" y="315.896" style="fill:#7D868C;" width="21.807" height="40.332"/>
			<rect x="240.932" y="356.228" style="fill:#333E48;" width="21.807" height="8.666"/>
		</g>
		<path style="fill:#DADBDC;" d="M220.393,258.125c0-17.365,14.077-31.441,31.442-31.441s31.442,14.076,31.442,31.441v37.232
			c0,17.365-14.077,31.441-31.442,31.441s-31.442-14.076-31.442-31.441V258.125z"/>
	</g>
	<path style="fill:#DADBDC;" d="M363.014,214.971c0-8.082-3.428-15.359-8.904-20.471c-0.824-36.938-20.643-69.186-50.075-87.369
		c0.206-1.367,0.313-2.766,0.313-4.191c0-15.463-12.536-28-28-28c-2.433,0-4.793,0.313-7.043,0.895
		c-5.129-5.787-12.615-9.439-20.957-9.439c-8.904,0-16.832,4.16-21.96,10.639c-8.49-8.395-20.157-13.58-33.04-13.58
		c-10.281,0-19.785,3.311-27.523,8.912c-5.111-5.48-12.391-8.912-20.477-8.912c-12.553,0-23.176,8.262-26.73,19.643
		c-6.646-3.598-14.258-5.643-22.347-5.643c-17.181,0-32.202,9.221-40.398,22.983c-2.646-1.667-5.77-2.646-9.128-2.646
		c-2.074,0-4.053,0.387-5.893,1.061c-2.463-3.594-6.595-5.955-11.28-5.955c-4.256,0-8.056,1.945-10.563,4.995
		c-0.603-0.063-1.214-0.101-1.834-0.101C7.689,97.791,0,105.48,0,114.965s7.689,17.174,17.174,17.174
		c2.561,0,4.979-0.578,7.158-1.588c-1.959,3.767-3.095,8.03-3.149,12.557c-10.39,8.621-17.009,21.629-17.009,36.185
		c0,12.426,4.832,23.719,12.707,32.123c-2.387,5.631-3.707,11.824-3.707,18.326c0,24.064,18.092,43.893,41.412,46.658
		c18.527,16.152,42.749,25.938,69.259,25.938h0.979c3.47,1.541,7.309,2.404,11.35,2.404s7.88-0.863,11.35-2.404h8.961
		c9.014,8.406,21.104,13.559,34.4,13.559c13.299,0,25.387-5.152,34.401-13.559h23.411c16.447,0,32.014-3.768,45.887-10.484
		c3.299,0.732,6.723,1.133,10.242,1.133c25.957,0,47-21.043,47-47c0-2.77-0.254-5.477-0.713-8.113
		C358.309,232.807,363.014,224.439,363.014,214.971z"/>
	<g>
		<path style="fill:#5C6670;" d="M386.346,92.971c23.197,0,42.002,18.805,42.002,42.004c0,23.195-18.805,42-42.002,42h-49.733
			c-23.196,0-42.001-18.805-42.001-42c0-23.199,18.805-42.004,42.001-42.004C336.613,92.971,386.346,92.971,386.346,92.971z"/>
		<circle style="fill:#333E48;" cx="367.015" cy="124.453" r="6.487"/>
		<path style="fill:#DADBDC;" d="M353.49,70.43c-5.527,0-10.53,2.242-14.151,5.863c-5.103-6.869-13.276-11.322-22.491-11.322
			c-15.464,0-28,12.537-28,28c0,0.154,0.01,0.305,0.012,0.457c-22.885,3.162-40.512,22.789-40.512,46.543c0,25.957,21.043,47,47,47
			c3.945,0,7.774-0.492,11.436-1.408c3.217,6.748,10.08,11.424,18.053,11.424c11.053,0,20.012-8.961,20.012-20.012
			c0-6.365-2.982-12.025-7.615-15.689c3.264-6.4,5.115-13.639,5.115-21.314c0-9.412-2.777-18.17-7.542-25.521
			c2.681-2.244,4.937-4.977,6.625-8.066c3.357,2.543,7.525,4.07,12.06,4.07c11.052,0,20.012-8.961,20.012-20.012
			S364.542,70.43,353.49,70.43z"/>
		<path style="fill:#5C6670;" d="M318.014,128.896l4.334,19.998c1.077,4.971-2.079,9.873-7.05,10.951
			c-4.971,1.076-9.873-2.08-10.95-7.051c-0.285-1.313-0.262-2.666,0-3.9l4.334-19.998c0.559-2.578,3.1-4.215,5.678-3.656
			C316.245,125.648,317.628,127.125,318.014,128.896z"/>
	</g>
</g>
</svg>`,
  className: 'custom-herd-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const sheepFootprintIcon = L.divIcon({
  html: `<div class="text-amber-800 opacity-60">
          <svg width="10%" height="10%" viewBox="0 0 772 253" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:serif="http://www.serif.com/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
    <g transform="matrix(1,0,0,1,-1423.395272,-9906.955329)">
        <g transform="matrix(1,0,0,1,0,-0.094488)">
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M268.072,176.542C267.69,182.572 268.651,187.591 256.195,199.154C256.161,199.186 243.437,213.521 234.973,200.192C231.11,194.109 232.972,192.8 243.722,184.996C245.397,183.78 263.466,170.661 267.107,173.922C267.762,174.509 267.526,174.552 268.072,176.542Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M459.287,119.323C473.227,104.898 493.688,104.304 495.586,109.46C497.539,114.765 471.758,133.228 470.377,134.156C462.143,139.686 454.609,125.876 459.287,119.323Z" style="fill:rgb(33,29,31);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M372.623,163.614C366.493,169.593 356.353,181.067 347.605,167.436C343.723,161.387 347.329,159.202 361.55,149.587C378.705,137.989 380.549,141.829 380.835,143.424C380.992,144.296 381.725,148.373 379.25,154.395C377.072,159.695 376.385,159.22 372.623,163.614Z" style="fill:rgb(33,30,31);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M223.279,183.592C222.53,181.105 216.683,174.284 239.622,163.769C251.192,158.465 259.052,163.217 259.43,163.579C260.539,164.644 262.933,166.939 247.936,178.987C233.687,190.433 229.491,195.256 223.279,183.592Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M171.299,207.254C178.895,201.757 182.952,221.279 169.115,240.218C161.079,251.217 151.002,239.506 150.573,238.466C148.346,233.062 162.829,215.303 171.299,207.254Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M366.608,141.604C361.89,146.233 346.915,159.635 342.585,158.234C339.12,157.112 329.975,147.13 338.844,139.91C358.619,123.808 378.837,127.984 370.994,136.953C368.886,139.362 368.908,139.272 366.608,141.604Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M495.531,140.53C490.783,145.304 478.86,159.234 469.92,144.254C467.368,139.978 467.312,137.795 484.542,126.572C501.332,115.636 503.018,118.987 503.42,120.521C505.772,129.486 496.701,139.268 495.531,140.53Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M246.604,275.599C239.464,282.663 230.078,292.489 221.596,279.44C217.492,273.124 222.412,270.438 235.548,261.584C252.734,250.001 254.575,253.82 254.858,255.416C254.971,256.049 255.504,259.057 254.228,263.42C252.14,270.553 248.07,273.86 246.604,275.599Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M70.772,294.777C64.841,300.183 56.003,310.596 46.996,297.196C43.539,292.054 45.907,289.5 60.216,280.007C77.798,268.341 79.405,271.118 80.174,272.636C80.81,273.891 80.686,279.135 79.096,283.347C76.886,289.205 71.817,293.68 70.772,294.777Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M614.418,104.438C609.16,110.848 596.917,128.015 586.661,112.397C583.565,107.684 585.409,105.107 599.168,95.007C601.806,93.07 616.613,81.933 618.655,86.418C621.662,93.025 615.212,103.188 614.418,104.438Z" style="fill:rgb(33,29,31);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M148.449,203.434C149.526,202.768 158.185,197.417 163.653,199.031C170.865,201.16 149.097,232.473 148.331,233.216C144.451,236.973 118.168,229.5 148.449,203.434Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M736.604,82.588C734.812,84.501 722.661,97.472 711.56,103.706C706.439,106.582 694.162,94.144 704.542,85.551C722.721,70.503 743.367,73.322 737.046,82.128C736.922,82.301 736.728,82.415 736.604,82.588Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M605.556,74.161C614.785,76.485 609.977,80.504 603.442,87.448C585.164,106.871 581.565,104.499 579.658,103.242C575.937,100.79 570.121,92.476 575.842,86.842C590.615,72.294 602.992,73.84 605.556,74.161Z" style="fill:rgb(34,30,31);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M761.113,121.509C761.293,118.317 759.215,111.901 778.473,109.28C780.334,109.026 794.973,107.034 801.338,114.636C802.507,116.031 804.252,119.957 782.36,127.185C769.033,131.585 763.394,135.398 761.113,121.509Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M212.383,252.367C214.51,250.625 232.995,235.49 245.375,242.735C247.81,244.16 250.353,248.53 221.684,268.86C214.057,274.268 203.872,260.306 212.383,252.367Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M109.117,295.463C111.034,286.389 135.964,278.543 147.233,285.882C156.658,292.021 117.626,308.278 117.498,308.302C109.204,309.881 109.125,296.689 109.117,295.463Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M63.52,259.063C64.29,259.185 72.289,260.46 72.648,262.465C73.451,266.943 47.28,289.259 42.566,288.19C41.748,288.005 25.804,278.66 40.789,267.893C52.192,259.7 61.572,259.172 63.52,259.063Z" style="fill:rgb(33,29,31);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M722.484,119.906C713.046,118.19 711.128,109.725 711.786,107.574C712.858,104.072 743.82,82.076 746.112,88.646C749.868,99.41 732.407,118.677 722.484,119.906Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M679.832,157.567C679.028,160.209 674.931,173.673 652.546,178.717C643.41,180.776 634.939,164.845 645.942,160.996C652.338,158.758 677.533,150.723 679.572,154.445C680.316,155.803 679.914,155.806 679.832,157.567Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M120.359,322.626C119.781,321.923 114.604,315.639 117.627,311.578C119.257,309.388 154.101,292.089 154.716,300.489C155.374,309.48 145.164,316.99 143.838,317.966C126.635,330.62 123.193,325.539 120.359,322.626Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M798.357,141.324C796.596,142.504 781.576,152.572 773.499,150.503C769.279,149.423 759.641,135.905 771.548,132.609C778.611,130.654 808.023,121.268 805.581,130.519C803.884,136.95 802.995,136.457 798.357,141.324Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M436.647,191.608C435.272,193.314 428.993,201.105 412.512,204.561C402.636,206.633 394.123,189.959 406.57,186.674C407.969,186.304 441.037,175.86 440.358,183.493C440.09,186.499 437.046,191.016 436.647,191.608Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M319.464,213.139C321.999,212.898 321.905,212.669 324.471,212.855C331.659,213.376 325.656,229.711 302.378,236.058C286.033,240.515 287.834,223.085 288.127,222.337C289.384,219.124 303.288,215.059 319.464,213.139Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M317.608,197.269C323.556,200.554 327.205,202.694 321.228,206.045C319.011,207.287 310.234,212.207 291.492,217.214C281.994,219.752 279.062,202.47 287.635,198.825C290.266,197.706 295.58,196.301 298.564,195.855C312.137,193.826 314.321,196.228 317.608,197.269Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M432.65,166.249C440.216,171.463 435.105,173.627 428.601,176.709C427.113,177.414 404.167,187.453 399.427,184.603C399.138,184.429 387.595,170.162 404.447,165.316C421.901,160.296 430.675,165.156 432.65,166.249Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M542.496,140.157C543.922,140.215 555.293,140.676 559.071,146.759C562.908,152.937 529.297,161.709 526.499,162.439C525.933,162.587 521.778,163.671 519.88,159.312C511.769,140.685 535.064,140.839 542.496,140.157Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M639.418,141.341C646.791,138.41 646.66,138.162 654.562,136.985C669.647,134.738 675.724,142.039 675.82,143.472C676.048,146.882 662.132,153.686 644.486,159.402C635.491,162.316 630.455,146.906 639.418,141.341Z" style="fill:rgb(33,29,30);"/>
            </g>
            <g transform="matrix(1,0,0,1,1389,9833.094488)">
                <path d="M534.564,181.883C533.612,181.938 527.02,182.321 524.485,175.506C520.664,165.234 525.172,164.556 541.495,160.47C546.043,159.332 560.185,156.698 562.309,158.704C564.231,160.518 561.301,169.72 552.239,175.051C545.23,179.174 536.033,181.51 534.564,181.883Z" style="fill:rgb(33,29,30);"/>
            </g>
        </g>
    </g>
</svg>
         </div>`,
  className: 'sheep-footprint-icon',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const vehicleIcon = L.divIcon({
  html: `<div class="text-blue-600 drop-shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2l10 20-10-4-10 4z"/>
          </svg>
         </div>`,
  className: 'custom-vehicle-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function MapController({ navigation }: { navigation: NavigationState }) {
  const map = useMap();
  
  // Only center and zoom in on navigation start
  useEffect(() => {
    if (navigation.isActive && navigation.progress === 0) {
      map.setView(navigation.currentPos, 14, { animate: true });
    }
  }, [navigation.isActive, navigation.progress, map]);

  return null;
}

const AnimatedHerdPopup = ({ type, size, speed }: { type: string, size: string, speed: string }) => (
  <Popup>
    <div className="p-1 min-w-40">
      <div className="flex items-center gap-2 mb-1">
         <div className="bg-orange-100 text-orange-600 p-1 rounded">
           <Footprints size={14} />
         </div>
         <span className="font-bold">{type} Herd (Moving)</span>
      </div>
      <div className="space-y-1 text-xs text-slate-600">
        <p className="italic text-[10px] mb-2 leading-tight">This herd is currently transitioning through a traditional pastoral route.</p>
        <div className="flex justify-between">
          <span>Est. Size:</span>
          <span className="font-medium text-slate-900">{size} head</span>
        </div>
        <div className="flex justify-between">
          <span>Avg. Speed:</span>
          <span className="font-medium text-slate-900">{speed} km/h</span>
        </div>
        <div className="flex justify-between">
          <span>Status:</span>
          <span className="font-medium text-amber-600 italic">In Motion</span>
        </div>
      </div>
    </div>
  </Popup>
);

export function Map({ 
  herds, 
  corridors, 
  highways, 
  settings, 
  navigation, 
  livestockProgress, 
  conflictProgress, 
  onSelection 
}: MapProps) {
  const center: [number, number] = [33.7233, 74.8213];

  // Calculate Livestock Position en-route (Traditional Route)
  const livestockIdx = Math.floor(livestockProgress * (LIVESTOCK_ROUTE.length - 1));
  const nextLivestockIdx = Math.min(livestockIdx + 1, LIVESTOCK_ROUTE.length - 1);
  const lRatio = (livestockProgress * (LIVESTOCK_ROUTE.length - 1)) % 1;
  const currentLivestockPos: [number, number] = [
    LIVESTOCK_ROUTE[livestockIdx][0] + (LIVESTOCK_ROUTE[nextLivestockIdx][0] - LIVESTOCK_ROUTE[livestockIdx][0]) * lRatio,
    LIVESTOCK_ROUTE[livestockIdx][1] + (LIVESTOCK_ROUTE[nextLivestockIdx][1] - LIVESTOCK_ROUTE[livestockIdx][1]) * lRatio
  ];

  // Calculate Conflict Livestock Position (on Driver's Route)
  const conflictIdx = Math.floor(conflictProgress * (NAV_ROUTE.length - 1));
  const nextConflictIdx = Math.min(conflictIdx + 1, NAV_ROUTE.length - 1);
  const cRatio = (conflictProgress * (NAV_ROUTE.length - 1)) % 1;
  const currentConflictPos: [number, number] = [
    NAV_ROUTE[conflictIdx][0] + (NAV_ROUTE[nextConflictIdx][0] - NAV_ROUTE[conflictIdx][0]) * cRatio,
    NAV_ROUTE[conflictIdx][1] + (NAV_ROUTE[nextConflictIdx][1] - NAV_ROUTE[conflictIdx][1]) * cRatio
  ];

  return (
    <div className="w-full h-full relative">
      <MapContainer 
        center={center} 
        zoom={9} 
        scrollWheelZoom={true}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <MapController navigation={navigation} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {settings.showTraffic && (
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
            opacity={0.3}
          />
        )}

        {settings.showHighways && highways.map(highway => (
          <Polyline
            key={highway.id}
            positions={highway.path}
            pathOptions={{
              color: highway.color,
              weight: 4,
              opacity: 0.8
            }}
          >
            <Popup>
              <div className="p-1">
                <h3 className="font-bold">{highway.name}</h3>
                <p className="text-xs text-slate-500">Major Arterial Route</p>
              </div>
            </Popup>
          </Polyline>
        ))}

        {navigation.isActive && (
          <>
            <Polyline
              positions={NAV_ROUTE}
              pathOptions={{
                color: '#2563eb',
                weight: 6,
                opacity: 0.8,
              }}
            />
            <Marker 
              position={navigation.currentPos} 
              icon={vehicleIcon}
              zIndexOffset={1000}
            />
          </>
        )}

        {/* Independent Livestock movement between Batote and Qazigund */}
        {LIVESTOCK_ROUTE.map((pos, i) => (
          <Marker 
            key={`footprint-${i}`}
            position={pos}
            icon={sheepFootprintIcon}
            zIndexOffset={-50}
          />
        ))}

        {/* Traditional Route Line for reference */}
        <Polyline 
          positions={LIVESTOCK_ROUTE} 
          pathOptions={{ color: '#d97706', weight: 12, opacity: 0.4 }}
        />
        <Marker 
          position={currentLivestockPos} 
          icon={herdIcon('Sheep')}
        >
          <AnimatedHerdPopup type="Sheep" size="150-200" speed="3.5" />
        </Marker>
        <Marker 
          position={[currentLivestockPos[0] + 0.005, currentLivestockPos[1] - 0.003]} 
          icon={herdIcon('Goats')}
        >
          <AnimatedHerdPopup type="Goats" size="80-100" speed="4.2" />
        </Marker>
        <Marker 
          position={[currentLivestockPos[0] - 0.004, currentLivestockPos[1] + 0.004]} 
          icon={herdIcon('Sheep')}
        >
          <AnimatedHerdPopup type="Sheep" size="120" speed="3.0" />
        </Marker>

        {/* Conflict Livestock on National Highway (Driver's Route) */}
        <Circle 
          center={currentConflictPos}
          radius={500}
          pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.1, weight: 1 }}
        />
        <Marker 
          position={currentConflictPos} 
          icon={herdIcon('Sheep')}
        >
          <AnimatedHerdPopup type="Sheep" size="250" speed="2.8" />
        </Marker>
        <Marker 
          position={[currentConflictPos[0] + 0.003, currentConflictPos[1] + 0.002]} 
          icon={herdIcon('Goats')}
        >
          <AnimatedHerdPopup type="Goats" size="150" speed="3.5" />
        </Marker>

        {settings.showCorridors && corridors.map(corridor => (
          <React.Fragment key={corridor.id}>
            {/* Background Glow */}
            <Polyline
              positions={corridor.path}
              pathOptions={{
                color: '#d97706',
                weight: 16,
                opacity: 0.1,
                lineCap: 'round'
              }}
            />
            <Polyline
              positions={corridor.path}
              pathOptions={{
                color: '#78350f',
                weight: 4,
                opacity: 0.6,
                lineCap: 'round',
                lineJoin: 'round',
                dashArray: '1, 10'
              }}
            >
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold text-amber-900">{corridor.name}</h3>
                  <p className="text-xs text-slate-500">Intensity: {corridor.intensity}</p>
                  <p className="text-xs text-slate-500">Season: {corridor.activeSeason}</p>
                </div>
              </Popup>
            </Polyline>
            {/* Sheep footprints along the corridor */}
            {corridor.path.map((pos, idx) => (
              idx % 2 === 0 && (
                <Marker 
                  key={`${corridor.id}-fp-${idx}`}
                  position={pos}
                  icon={sheepFootprintIcon}
                  interactive={true}
                />
              )
            ))}
          </React.Fragment>
        ))}

        {settings.showHerds && herds.map(herd => (
          <Marker
            key={herd.id}
            position={herd.position}
            icon={herdIcon(herd.type)}
            eventHandlers={{
              click: () => onSelection(herd),
            }}
          >
            <Popup>
              <div className="p-1 min-w-40">
                <div className="flex items-center gap-2 mb-1">
                   <div className="bg-orange-100 text-orange-600 p-1 rounded">
                     <Footprints size={14} />
                   </div>
                   <span className="font-bold">{herd.type} Herd</span>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Size:</span>
                    <span className="font-medium text-slate-900">{herd.size} head</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Speed:</span>
                    <span className="font-medium text-slate-900">{herd.speed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reported:</span>
                    <span className="font-medium text-slate-900">{new Date(herd.lastUpdated).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
