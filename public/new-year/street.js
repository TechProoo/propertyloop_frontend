// The New Year street: six houses, ten windows each, so sixty windows in all.
// Used by countdown.html, where one window lights for every second.
(function () {
  // [wall top, wall colour, roof points, columns, rows, window width, window height]
  var HOUSES = [
    [150, "#1f4a33", "20,150 100,78 180,150", 2, 5, 30, 26],
    [96, "#2a5a40", "20,96 20,80 180,80 180,96", 5, 2, 16, 74],
    [186, "#183d2a", "8,186 56,132 144,132 192,186", 5, 2, 18, 38],
    [70, "#24533a", "20,70 180,34 180,70", 2, 5, 38, 40],
    [160, "#2d6045", "20,160 60,106 100,160 140,106 180,160", 5, 2, 16, 48],
    [116, "#1c4530", "12,116 100,56 188,116", 2, 5, 34, 32],
  ];
  var FLOOR = 380;
  var DOOR = 62;

  function house(spec) {
    var top = spec[0], cols = spec[3], rows = spec[4], w = spec[5], h = spec[6];
    var gapX = (160 - cols * w) / (cols + 1);
    var gapY = (FLOOR - DOOR - top - rows * h) / (rows + 1);
    var out =
      '<svg viewBox="0 0 200 380" aria-hidden="true">' +
      '<polygon points="' + spec[2] + '" fill="#c9a26a"/>' +
      '<rect x="20" y="' + top + '" width="160" height="' + (FLOOR - top) + '" fill="' + spec[1] + '"/>' +
      '<rect class="door" x="86" y="' + (FLOOR - DOOR + 6) + '" width="28" height="' + (DOOR - 6) + '"/>';
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        out +=
          '<rect class="pane" x="' + (20 + gapX + c * (w + gapX)).toFixed(1) +
          '" y="' + (top + gapY + r * (h + gapY)).toFixed(1) +
          '" width="' + w + '" height="' + h + '"/>';
    return out + "</svg>";
  }

  window.buildStreet = function (el) {
    el.innerHTML = HOUSES.map(house).join("");
    var panes = el.querySelectorAll(".pane");
    var doors = el.querySelectorAll(".door");
    // Light the first `count` windows; a door lights once its house is full.
    return function (count) {
      panes.forEach(function (p, i) { p.classList.toggle("lit", i < count); });
      doors.forEach(function (d, i) { d.classList.toggle("lit", count >= (i + 1) * 10); });
    };
  };
})();
