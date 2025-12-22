export function drawAreaChart(containerSelector) {
    //clear container if needed
    d3.select(containerSelector).selectAll("*").remove();

    // === CONFIGURATION ===
    const margin = { top: 40, right: 75, bottom: 30, left: 75 };
    const width = 500;
    const height = 300;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const parseDate = d3.timeParse("%Y");
    const formatYear = d3.timeFormat("%Y");

    const svg = d3.select(containerSelector)
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    const chartGroup = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);


    // === LOAD & PROCESS DATA ===
    d3.csv("data/UserDatabase.csv", d => { //filepath always relative to index.html
        if (d.Released === "0") return null;
        d.Released = parseDate(d.Released);
        return d;
    }).then(initChart).catch(error => {
        console.error("Data load error:", error);
    });

    // === MAIN CHART FUNCTION ===
    function initChart(data) {
        console.log("Chart data loaded:", data);
        if (!data || data.length === 0) {
            d3.select(containerSelector).append("p").text("No data to display.");
            return;
        }
        // Group by user and year
        const grouped = d3.group(data, d => d.User);
        const userData = Array.from(grouped, ([user, records]) => ({
            user,
            years: Array.from(
                d3.group(records, d => d.Released),
                ([year, values]) => ({ year, yearCount: values.length })
            ).sort((a, b) => a.year - b.year)
        }));

        // Get global scales
        const allCounts = userData.flatMap(u => u.years.map(d => d.yearCount));
        const allYears = userData.flatMap(u => u.years.map(d => d.year));

        const x = d3.scaleTime().domain(d3.extent(allYears)).range([0, innerWidth]);
        const y = d3.scaleLinear().domain([0, d3.max(allCounts)]).range([innerHeight, 0]);

        addTitles(svg);
        addAxes(svg, x, y);
        drawAreas(chartGroup, userData, x, y);
        drawLegend(svg, userData);
        addTooltip(chartGroup, x, y);
    }

    // === DRAW FUNCTIONS ===
    function addAxes(svg, x, y) {
        const xAxis = d3.axisBottom(x).ticks(8);
        const yAxis = d3.axisLeft(y);

        const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
        g.append("g").attr("transform", `translate(0,${innerHeight})`).call(xAxis);
        g.append("g").call(yAxis);
    }

    function addTitles(svg) {
        svg.append("text")
            .attr("x", margin.left + innerWidth / 2)
            .attr("y", height + margin.top + margin.bottom - 5)
            .attr("text-anchor", "middle")
            .text("Release Year");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -(margin.top + innerHeight / 2))
            .attr("y", 15)
            .attr("text-anchor", "middle")
            .text("Number of Records");

        svg.append("text")
            .attr("x", (width + margin.left + margin.right) / 2)
            .attr("y", 25)
            .attr("text-anchor", "middle")
            .style("font-weight", "bold")
            .text("User's Record Distribution by Release Year");
    }

    function drawAreas(g, data, x, y) {
        const area = d3.area()
            .x(d => x(d.year))
            .y0(innerHeight)
            .y1(d => y(d.yearCount));

        data.forEach((user, i) => {
            g.append("path")
                .datum(user.years)
                .attr("fill", d3.schemeCategory10[i % 10])
                .attr("opacity", 0.6)
                .attr("d", area)
                .append("title")
                .text(user.user);
        });
    }

    function drawLegend(svg, data) {
        const legend = svg.append("g")
            .attr("transform", `translate(${margin.left + innerWidth + 10},${margin.top})`);

        data.forEach((user, i) => {
            const row = legend.append("g").attr("transform", `translate(0, ${i * 20})`);

            row.append("rect")
                .attr("width", 10)
                .attr("height", 10)
                .attr("fill", d3.schemeCategory10[i % 10]);

            row.append("text")
                .attr("x", 15)
                .attr("y", 10)
                .attr("font-size", "12px")
                .text(user.user);
        });
    }

    function addTooltip(g, x, y) {
        const tooltip = d3.select("body").append("div")
            .attr("id", "tooltip")
            .style("position", "absolute")
            .style("background", "white")
            .style("border", "1px solid #ccc")
            .style("padding", "4px 8px")
            .style("font-size", "12px")
            .style("pointer-events", "none")
            .style("opacity", 0);

        const hoverLine = g.append("line")
            .attr("stroke", "#999")
            .attr("y1", 0)
            .attr("y2", innerHeight)
            .style("stroke-dasharray", "3,3")
            .style("opacity", 0);

        g.append("rect")
            .attr("width", innerWidth)
            .attr("height", innerHeight)
            .style("fill", "none")
            .style("pointer-events", "all")
            .on("mousemove", function (event) {
                const [mx] = d3.pointer(event);
                const year = formatYear(x.invert(mx));

                hoverLine
                    .attr("x1", mx)
                    .attr("x2", mx)
                    .style("opacity", 1);

                tooltip
                    .style("left", `${event.pageX + 10}px`)
                    .style("top", `${event.pageY - 20}px`)
                    .style("opacity", 1)
                    .html(`Year: ${year}`);
            })
            .on("mouseout", function () {
                hoverLine.style("opacity", 0);
                tooltip.style("opacity", 0);
            });
    }
}