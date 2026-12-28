var map_width = $("#map").width();
var map_height = 425;
var chart_margin = {top: 10, right: 50, bottom: 10, left: 0};
var chart_width = $("#chart-1").width() - chart_margin.left - chart_margin.right;
var chart_height = 180 - chart_margin.top - chart_margin.bottom;

var projection = d3.geo.albersUsa()
.scale(850)
.translate([map_width / 2, map_height / 2]);

var path = d3.geo.path().projection(projection);

// Create the SVGs
var map_svg = d3.select("#map")
.append("svg")
.attr("width", map_width)
.attr("height", map_height);

var chart_1 = d3.select("#chart-1")
.append("svg")
.attr("width", chart_width + chart_margin.left + chart_margin.right)
.attr("height", chart_height + chart_margin.top + chart_margin.bottom);

var chart_2 = d3.select("#chart-2")
.append("svg")
.attr("width", chart_width + chart_margin.left + chart_margin.right)
.attr("height", chart_height + chart_margin.top + chart_margin.bottom);

var chart_3 = d3.select("#chart-3")
.append("svg")
.attr("width", chart_width + chart_margin.left + chart_margin.right)
.attr("height", chart_height + chart_margin.top + chart_margin.bottom);

queue()
.defer(d3.json, "state_1870.json")
.defer(d3.csv, "missions-aggregated.csv")
.defer(d3.csv, "missions-summary.csv")
.await(ready);

function ready(error, state_1870, missions, summary) {
  if (error) throw error;

  // Some years have no recorded value ("NA"); draw those as empty bars
  summary.forEach(function(d) {
    d.missions_total = +d.missions_total || 0;
    d.confessions = +d.confessions || 0;
    d.converts = +d.converts || 0;
  });

  map_svg.selectAll(".states")
  .data(topojson.feature(state_1870, state_1870.objects.states).features)
  .enter().append("path")
  .attr("class", function(d) { return "state " + d.id; })
  .attr("d", path);

  map_svg.append("path")
  .datum(topojson.mesh(state_1870, state_1870.objects.states))
  .attr("d", path)
  .attr("class", "border");

  map_svg.selectAll("circles.points")
  .data(missions)
  .enter()
  .append("circle")
  // .attr("r", function(d) {return 2 * Math.sqrt(d.converts)})
  .attr("r", 3)
  .attr("class","mission")
  .attr("transform", function(d) {return "translate(" + projection([d.long,d.lat]) + ")";});

  // Scales for charts
  var scale_1 = d3.scale.linear()
  .domain([0, d3.max(summary, function(d) {return +d.missions_total})])
  .range([chart_height, 0]);

  var axis_1 = d3.svg.axis()
  .scale(scale_1)
  .orient("right")
  .ticks(5);

  var scale_2 = d3.scale.linear()
  .domain([0, d3.max(summary, function(d) {return +d.confessions})])
  .range([chart_height, 0]);

  var axis_2 = d3.svg.axis()
  .scale(scale_2)
  .orient("right")
  .ticks(5);

  var scale_3 = d3.scale.linear()
  .domain([0, d3.max(summary, function(d) {return +d.converts})])
  .range([chart_height, 0]);

  var axis_3 = d3.svg.axis()
  .scale(scale_3)
  .orient("right")
  .ticks(5);

  var bar_width = chart_width / summary.length;

  // Draw the charts
  chart_1.selectAll("rect")
  .data(summary)
  .enter()
  .append("rect")
  .attr("x", function(d, i) { return i * bar_width; })
  .attr("y", function(d, i) { return scale_1(+d.missions_total); })
  .attr("width", bar_width)
  .attr("height", function(d, i) { return chart_height - scale_1(+d.missions_total); })

  chart_1.append("g")
  .attr("class", "y axis")
  .call(axis_1)
  .attr("transform", "translate(" + (chart_width + 1) + ",0)")

  chart_2.selectAll("rect")
  .data(summary)
  .enter()
  .append("rect")
  .attr("x", function(d, i) { return i * bar_width; })
  .attr("y", function(d, i) { return scale_2(+d.confessions); })
  .attr("width", bar_width)
  .attr("height", function(d, i) { return chart_height - scale_2(+d.confessions); })

  chart_2.append("g")
  .attr("class", "y axis")
  .call(axis_2)
  .attr("transform", "translate(" + (chart_width + 1) + ",0)")

  chart_3.selectAll("rect")
  .data(summary)
  .enter()
  .append("rect")
  .attr("x", function(d, i) { return i * bar_width; })
  .attr("y", function(d, i) { return scale_3(+d.converts); })
  .attr("width", bar_width)
  .attr("height", function(d, i) { return chart_height - scale_3(+d.converts); })

  chart_3.append("g")
  .attr("class", "y axis")
  .call(axis_3)
  .attr("transform", "translate(" + (chart_width + 1) + ",0)")

  // Show the missions for a single year and highlight that year in the charts
  function show_year(year) {
    $("#current-year").text(year);

    map_svg.selectAll(".mission")
    .classed("hidden", function(d) { return +d.year !== year; });

    [chart_1, chart_2, chart_3].forEach(function(chart) {
      chart.selectAll("rect")
      .classed("active", function(d) { return +d.year_start === year; });
    });
  }

  // Show the missions for every year
  function show_all_years() {
    $("#current-year").text("1851-1906");

    map_svg.selectAll(".mission")
    .classed("hidden", false);

    [chart_1, chart_2, chart_3].forEach(function(chart) {
      chart.selectAll("rect")
      .classed("active", false);
    });
  }

  // Setup the slider to select the year
  $("#year-selector").slider({
    min: 1851,
    max: 1906,
    step: 1,
    slide: function ( event, ui ) {
      $("#all-checkbox").prop("checked", false);
      show_year(ui.value);
    }
  });

  $("#all-checkbox").click( function() {
    if ($("#all-checkbox").prop("checked")) {
      show_all_years();
    } else {
      show_year($("#year-selector").slider("option", "value"));
    }
  });

}
