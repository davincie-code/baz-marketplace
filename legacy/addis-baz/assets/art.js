/* BAZ — flat vector artwork library for listing cards */
(function (global) {
  "use strict";

  var A = {};

  A.car = '<rect width="400" height="300" fill="#EEF4F1"/><circle cx="200" cy="128" r="104" fill="#DCEBE2"/>' +
    '<path d="M0 244h400v56H0z" fill="#E3EDE7"/><g stroke="#CBDCD1" stroke-width="6" stroke-linecap="round"><path d="M36 272h64M140 272h64M244 272h120"/></g>' +
    '<ellipse cx="200" cy="232" rx="116" ry="11" fill="#1A2B20" opacity=".1"/>' +
    '<path d="M70 212v-14c0-13 9-24 22-27l40-9 33-32c7-7 16-10 26-10h42c11 0 21 4 28 11l26 29 27 9c13 5 22 16 22 29v14c0 5-4 9-9 9h-15a26 26 0 00-52 0H136a26 26 0 00-52 0h-5c-5 0-9-4-9-9z" fill="#FFFFFF" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M158 160l24-24c4-4 10-6 16-6h10v30z" fill="#BFD9EA" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M212 130h18c8 0 15 4 19 10l16 20h-53z" fill="#BFD9EA" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="180" y="104" width="40" height="20" rx="5" fill="#F5C518" stroke="#173D2A" stroke-width="4"/>' +
    '<circle cx="138" cy="221" r="23" fill="#22322A"/><circle cx="138" cy="221" r="9" fill="#EDF1EE"/>' +
    '<circle cx="266" cy="221" r="23" fill="#22322A"/><circle cx="266" cy="221" r="9" fill="#EDF1EE"/>' +
    '<path d="M330 192h24" stroke="#F5C518" stroke-width="7" stroke-linecap="round"/>';

  A.apartment = '<rect width="400" height="300" fill="#F3EFE7"/><circle cx="200" cy="130" r="104" fill="#E7E9DC"/>' +
    '<rect x="34" y="28" width="150" height="120" rx="8" fill="#CFE6F2" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M44 132l22-30 16 18 18-26 20 30 20-22 22 30z" fill="#9FBCC7" opacity=".7"/>' +
    '<rect x="96" y="28" width="6" height="120" fill="#173D2A" opacity=".25"/><rect x="34" y="82" width="150" height="6" fill="#173D2A" opacity=".25"/>' +
    '<ellipse cx="200" cy="254" rx="140" ry="16" fill="#173D2A" opacity=".08"/>' +
    '<path d="M92 210v-40a16 16 0 0116-16h112a16 16 0 0116 16v40z" fill="#157347" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="80" y="204" width="180" height="34" rx="12" fill="#1B8A56" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="70" y="188" width="20" height="56" rx="10" fill="#157347" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="250" y="188" width="20" height="56" rx="10" fill="#157347" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="106" y="170" width="52" height="26" rx="8" fill="#F5C518" stroke="#173D2A" stroke-width="4" transform="rotate(-6 132 183)"/>' +
    '<rect x="182" y="236" width="14" height="22" rx="6" fill="#8A5A3B"/>' +
    '<path d="M330 252v-60M330 206c-17 0-26-11-26-22 15 0 26 9 26 22zM330 192c17 0 26-11 26-22-15 0-26 9-26 22z" fill="#2A9D8F" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="316" y="250" width="28" height="22" rx="6" fill="#B07C46" stroke="#173D2A" stroke-width="4"/>';

  A.building = '<rect width="400" height="300" fill="#EDF1F6"/><circle cx="200" cy="120" r="104" fill="#DFE7EF"/>' +
    '<ellipse cx="200" cy="266" rx="120" ry="12" fill="#173D2A" opacity=".1"/>' +
    '<rect x="120" y="40" width="160" height="220" rx="8" fill="#EDE3D2" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="140" y="62" width="42" height="38" rx="5" fill="#CFE6F2" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="218" y="62" width="42" height="38" rx="5" fill="#CFE6F2" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="140" y="126" width="42" height="38" rx="5" fill="#CFE6F2" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="218" y="126" width="42" height="38" rx="5" fill="#CFE6F2" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="176" y="186" width="48" height="74" rx="6" fill="#157347" stroke="#173D2A" stroke-width="4"/>' +
    '<circle cx="214" cy="224" r="4" fill="#F5C518"/>' +
    '<rect x="104" y="100" width="12" height="46" rx="4" fill="#C8BFAE" stroke="#173D2A" stroke-width="3"/>' +
    '<path d="M52 262h296" stroke="#173D2A" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M300 262c0-24 16-42 36-42s36 18 36 42z" fill="#2A9D8F" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="330" y="258" width="12" height="18" fill="#8A5A3B"/>';

  A.laptop = '<rect width="400" height="300" fill="#F0F2F7"/><circle cx="200" cy="126" r="104" fill="#E1E5F0"/>' +
    '<ellipse cx="200" cy="248" rx="130" ry="14" fill="#173D2A" opacity=".09"/>' +
    '<rect x="24" y="210" width="352" height="18" rx="6" fill="#C89A6B" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M126 202l14-92a10 10 0 0110-8h100a10 10 0 0110 8l14 92z" fill="#D9DEE7" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="152" y="120" width="96" height="62" rx="5" fill="#9FB6CC" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M158 176l30-30 20 18 16-20 18 32z" fill="#6E8FA8"/>' +
    '<path d="M110 202h180l14 8H96z" fill="#C3C9D4" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="296" y="172" width="44" height="36" rx="6" fill="#FFFFFF" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M310 184h18M310 196h12" stroke="#9FB6CC" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M74 176v-30a20 20 0 0120-20 20 20 0 0120 20v8" fill="none" stroke="#157347" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M74 178c-18 0-26-12-26-25 16 0 26 10 26 25z" fill="#2A9D8F" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>';

  A.tv = '<rect width="400" height="300" fill="#EEF1F5"/><circle cx="200" cy="124" r="104" fill="#E0E6EC"/>' +
    '<ellipse cx="200" cy="256" rx="118" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<rect x="66" y="42" width="268" height="164" rx="10" fill="#2E3C3A" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="80" y="56" width="240" height="136" rx="5" fill="#BFD9EA" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M80 192l60-52 34 30 30-38 60 60z" fill="#7EA3BC"/><circle cx="274" cy="92" r="18" fill="#F5C518"/>' +
    '<rect x="176" y="206" width="48" height="26" fill="#2E3C3A" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="140" y="230" width="120" height="14" rx="7" fill="#3C4C48" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="286" y="222" width="58" height="22" rx="6" fill="#F5C518" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M298 233h34" stroke="#173D2A" stroke-width="3" stroke-linecap="round"/>';

  A.phone = '<rect width="400" height="300" fill="#EFF3F0"/><circle cx="200" cy="128" r="104" fill="#DDE9E3"/>' +
    '<ellipse cx="200" cy="252" rx="110" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<rect x="140" y="30" width="120" height="220" rx="20" fill="#26332E" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="150" y="46" width="100" height="186" rx="13" fill="#BFD9EA" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M150 176l32-38 22 22 18-24 28 38z" fill="#7EA3BC"/>' +
    '<rect x="182" y="36" width="36" height="8" rx="4" fill="#26332E"/><circle cx="200" cy="242" r="7" fill="#4C5C55"/>' +
    '<g fill="#FFFFFF" stroke="#173D2A" stroke-width="4"><circle cx="312" cy="168" r="17"/><circle cx="312" cy="212" r="17"/></g>' +
    '<path d="M295 168c-24 0-28-26-28-44" fill="none" stroke="#173D2A" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="40" y="136" width="58" height="82" rx="14" fill="#FFFFFF" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M58 162h24M58 182h16" stroke="#2A9D8F" stroke-width="5" stroke-linecap="round"/>';

  A.fashion = '<rect width="400" height="300" fill="#FBF1F2"/><circle cx="200" cy="126" r="104" fill="#F6E2E4"/>' +
    '<ellipse cx="200" cy="258" rx="120" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<circle cx="200" cy="46" r="13" fill="#C08B5A" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M166 60h68l-8 44 42 124c2 7-3 13-10 13H142c-7 0-12-6-10-13l42-124z" fill="#FFFFFF" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M166 60h68l-6 28h-56z" fill="#D62828"/>' +
    '<g stroke="#157347" stroke-width="4" fill="none" stroke-linecap="round"><path d="M156 138h88M152 168h96M146 202h108"/></g>' +
    '<g fill="#F5C518"><circle cx="176" cy="138" r="5"/><circle cx="224" cy="168" r="5"/><circle cx="190" cy="202" r="5"/></g>' +
    '<path d="M40 246h54c9 0 16 7 16 16v8H24v-8c0-9 7-16 16-16z" fill="#8A5A3B" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M126 246h42c9 0 16 7 16 16v8h-74v-8c0-9 7-16 16-16z" fill="#A9703F" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>';

  A.sofa = '<rect width="400" height="300" fill="#F4EFE7"/><circle cx="200" cy="128" r="104" fill="#E8E3D6"/>' +
    '<ellipse cx="200" cy="256" rx="130" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<path d="M74 200v-46a22 22 0 0122-22h208a22 22 0 0122 22v46z" fill="#8E9AA0" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="56" y="186" width="288" height="56" rx="18" fill="#A3AEB3" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="52" y="172" width="26" height="70" rx="12" fill="#8E9AA0" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="322" y="172" width="26" height="70" rx="12" fill="#8E9AA0" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="112" y="146" width="56" height="36" rx="10" fill="#F5C518" stroke="#173D2A" stroke-width="4" transform="rotate(-6 140 164)"/>' +
    '<rect x="232" y="146" width="56" height="36" rx="10" fill="#D62828" stroke="#173D2A" stroke-width="4" transform="rotate(6 260 164)"/>' +
    '<rect x="84" y="240" width="16" height="24" rx="5" fill="#8A5A3B"/><rect x="300" y="240" width="16" height="24" rx="5" fill="#8A5A3B"/>' +
    '<path d="M362 256v-44M362 216c-14 0-21-9-21-19 12 0 21 8 21 19zM362 204c14 0 21-9 21-19-12 0-21 8-21 19z" fill="#2A9D8F" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>';

  A.tools = '<rect width="400" height="300" fill="#F6EFE4"/><circle cx="200" cy="126" r="104" fill="#EFE2CE"/>' +
    '<ellipse cx="200" cy="258" rx="130" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<rect x="282" y="52" width="88" height="88" rx="8" fill="#E4D6BE" stroke="#173D2A" stroke-width="5"/>' +
    '<g fill="#A87C4E"><circle cx="306" cy="78" r="5"/><circle cx="346" cy="78" r="5"/><circle cx="306" cy="114" r="5"/><circle cx="346" cy="114" r="5"/></g>' +
    '<rect x="40" y="196" width="320" height="22" rx="6" fill="#C89A6B" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="66" y="218" width="16" height="42" rx="5" fill="#A87C4E" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="318" y="218" width="16" height="42" rx="5" fill="#A87C4E" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="60" y="176" width="280" height="20" rx="4" fill="#E0B878" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="86" y="138" width="26" height="46" rx="9" fill="#157347" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M108 150h94v16h-94z" fill="#CBD3D8" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M108 166l94 16" stroke="#173D2A" stroke-width="4" stroke-dasharray="7 7"/>' +
    '<g transform="rotate(-14 252 132)"><rect x="242" y="112" width="16" height="62" rx="6" fill="#8A5A3B" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="224" y="96" width="52" height="26" rx="6" fill="#5B6670" stroke="#173D2A" stroke-width="4"/></g>';

  A.coffee = '<rect width="400" height="300" fill="#F7EFE6"/><circle cx="200" cy="126" r="104" fill="#F0E2D0"/>' +
    '<ellipse cx="200" cy="252" rx="124" ry="26" fill="#E0B878" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M142 122c0-25 26-42 58-42s58 17 58 42c0 34-26 58-58 58s-58-24-58-58z" fill="#2E3C3A" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M258 134c23 2 31 12 31 24s-11 20-27 20" fill="none" stroke="#173D2A" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M200 80V58c0-8 6-14 14-14" fill="none" stroke="#173D2A" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="214" cy="40" r="9" fill="#F5C518" stroke="#173D2A" stroke-width="4"/>' +
    '<g fill="#FFFFFF" stroke="#173D2A" stroke-width="4"><path d="M72 182h46v20c0 13-10 23-23 23s-23-10-23-23z"/><path d="M118 190h14a10 10 0 010 20h-14"/>' +
    '<path d="M290 182h46v20c0 13-10 23-23 23s-23-10-23-23z"/></g>' +
    '<g fill="#6B4A2F"><ellipse cx="186" cy="196" rx="9" ry="6" transform="rotate(-20 186 196)"/><ellipse cx="212" cy="204" rx="9" ry="6" transform="rotate(15 212 204)"/></g>' +
    '<path d="M264 178c14-8 22 2 30-6" fill="none" stroke="#D62828" stroke-width="4" stroke-linecap="round"/>';

  A.bike = '<rect width="400" height="300" fill="#EDF3F6"/><circle cx="200" cy="126" r="104" fill="#DCE9EF"/>' +
    '<ellipse cx="200" cy="250" rx="110" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<g fill="none" stroke="#173D2A" stroke-width="6"><circle cx="96" cy="212" r="48"/><circle cx="304" cy="212" r="48"/></g>' +
    '<g fill="none" stroke="#157347" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M96 212l52-74 66 74H96l44-40h80l34 40"/></g>' +
    '<path d="M148 138h58" stroke="#173D2A" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M198 212l26-92" stroke="#173D2A" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="224" cy="120" r="12" fill="#2E3C3A" stroke="#173D2A" stroke-width="5"/>' +
    '<path d="M112 122h58l-16 24h-48z" fill="#F5C518" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>';

  A.produce = '<rect width="400" height="300" fill="#F1F4EA"/><circle cx="200" cy="124" r="104" fill="#E3EBD8"/>' +
    '<ellipse cx="200" cy="256" rx="124" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<path d="M104 168h192l-16 88H120z" fill="#C89A6B" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M112 200h176M108 230h184" stroke="#A87C4E" stroke-width="5"/>' +
    '<g fill="#2A6B3F" stroke="#173D2A" stroke-width="4"><ellipse cx="150" cy="156" rx="24" ry="30"/><ellipse cx="200" cy="146" rx="24" ry="31"/><ellipse cx="250" cy="156" rx="24" ry="30"/></g>' +
    '<g fill="#7FBF4F"><circle cx="150" cy="150" r="8"/><circle cx="200" cy="140" r="8"/><circle cx="250" cy="150" r="8"/></g>' +
    '<g fill="#E8A33D" stroke="#173D2A" stroke-width="4"><circle cx="130" cy="184" r="18"/><circle cx="178" cy="180" r="18"/><circle cx="226" cy="182" r="18"/><circle cx="272" cy="186" r="18"/></g>';

  A.chicken = '<rect width="400" height="300" fill="#FBF2E4"/><circle cx="200" cy="126" r="104" fill="#F4E4C8"/>' +
    '<ellipse cx="200" cy="252" rx="116" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<path d="M132 218c0-46 34-78 76-78s70 28 70 66c0 20-14 34-34 34h-70c-26 0-42-6-42-22z" fill="#F3F5EF" stroke="#173D2A" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M118 150c-6-16 4-30 18-28 2-14 18-18 26-8 8-8 24-4 24 8 14-4 22 12 14 26" fill="none" stroke="#D62828" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="226" cy="158" r="6" fill="#173D2A"/>' +
    '<path d="M268 174l26 10-26 10z" fill="#E08A1E" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M160 236v22M180 236v22M232 236v22M252 236v22" stroke="#E08A1E" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M120 212c-22 4-34-6-38-20" fill="none" stroke="#173D2A" stroke-width="5" stroke-linecap="round"/>' +
    '<g fill="#FFFFFF" stroke="#173D2A" stroke-width="4"><ellipse cx="332" cy="224" rx="18" ry="24"/><ellipse cx="300" cy="242" rx="16" ry="21"/></g>';

  A.desk = '<rect width="400" height="300" fill="#EFF2F6"/><circle cx="200" cy="126" r="104" fill="#E0E7EF"/>' +
    '<ellipse cx="200" cy="256" rx="126" ry="12" fill="#173D2A" opacity=".09"/>' +
    '<rect x="48" y="176" width="304" height="18" rx="6" fill="#C89A6B" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="68" y="194" width="14" height="58" rx="5" fill="#A87C4E" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="318" y="194" width="14" height="58" rx="5" fill="#A87C4E" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="108" y="66" width="184" height="112" rx="8" fill="#2E3C3A" stroke="#173D2A" stroke-width="5"/>' +
    '<rect x="120" y="78" width="160" height="88" rx="4" fill="#BFD9EA" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M120 166l40-34 24 20 20-24 40 38z" fill="#7EA3BC"/>' +
    '<rect x="184" y="178" width="32" height="16" fill="#2E3C3A" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="154" y="192" width="92" height="10" rx="5" fill="#3C4C48" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="112" y="196" width="106" height="14" rx="4" fill="#E8ECEF" stroke="#173D2A" stroke-width="4"/>' +
    '<rect x="244" y="146" width="34" height="30" rx="6" fill="#D62828" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M278 154h10a8 8 0 010 16h-10" fill="none" stroke="#173D2A" stroke-width="4"/>' +
    '<path d="M348 250v-42M348 212c-16 0-24-10-24-22 14 0 24 9 24 22zM348 200c16 0 24-10 24-22-14 0-24 9-24 22z" fill="#2A9D8F" stroke="#173D2A" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="330" y="248" width="36" height="24" rx="5" fill="#C89A6B" stroke="#173D2A" stroke-width="4"/>';

  A.generic = '<rect width="400" height="300" fill="#F2EFE8"/><circle cx="200" cy="142" r="96" fill="#E7E2D6"/>' +
    '<ellipse cx="200" cy="258" rx="96" ry="11" fill="#173D2A" opacity=".08"/>' +
    '<path d="M246 96l-96 96 2 46 46 2 96-96z" fill="#FFFFFF" stroke="#157347" stroke-width="6" stroke-linejoin="round"/>' +
    '<circle cx="198" cy="198" r="13" fill="#F5C518" stroke="#157347" stroke-width="5"/>';

  A.art = function (key) {
    var inner = A[key] || A.generic;
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' + inner + '</svg>';
  };

  global.ART = A;
})(window);
