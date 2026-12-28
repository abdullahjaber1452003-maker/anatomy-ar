"use strict";
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var htmls = fs.readdirSync(".").filter(function (f) { return /\.html$/i.test(f); });
var map = {};
var re = /assets\/([a-zA-Z0-9._\/-]+)\?v=([a-zA-Z0-9._-]+)/g;

for (var i = 0; i < htmls.length; i++) {
  var h = htmls[i];
  var txt = fs.readFileSync(h, "utf8");
  var m;
  while ((m = re.exec(txt)) !== null) {
    var file = m[1], ver = m[2];
    if (!map[file]) map[file] = {};
    if (!map[file][ver]) map[file][ver] = [];
    map[file][ver].push(h);
  }
}

var warns = 0;
Object.keys(map).sort().forEach(function (file) {
  var vers = Object.keys(map[file]);
  if (vers.length > 1) {
    warns++;
    console.log("VERSION_MISMATCH: assets/" + file + " -> " + vers.map(function (v) {
      return v + " (" + map[file][v].length + " html)";
    }).join(", "));
  }
});

try {
  var out = cp.execSync("git diff --name-only HEAD", { encoding: "utf8" });
  var changed = out.split(/\r?\n/).filter(function (l) { return /^assets\/.+\.(js|css)$/.test(l); });
  var htmlDiff = cp.execSync("git diff -- *.html", { encoding: "utf8" });
  changed.forEach(function (full) {
    var rel = full.replace(/^assets\//, "");
    if (map[rel] && htmlDiff.indexOf(rel + "?v=") < 0) {
      warns++;
      console.log("STALE_V_WARN: " + full + " modified without ?v= bump in HTML");
    }
  });
} catch (e) {}

if (warns === 0) {
  console.log("CHECK_VERSIONS_OK: all ?v= strings are consistent.");
} else {
  console.log("CHECK_VERSIONS_DONE: " + warns + " warning(s) found.");
}