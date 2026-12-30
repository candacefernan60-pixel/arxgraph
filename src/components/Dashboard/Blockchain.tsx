import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

interface GraphNode extends d3.SimulationNodeDatum {
    id: string;
    group: string;
}

interface Link {
    source: string | GraphNode;
    target: string | GraphNode;
    value: number;
}

interface GraphData {
    nodes: GraphNode[];
    links: Link[];
}

const BlockchainGraph2: React.FC = () => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const simulationRef = useRef<d3.Simulation<GraphNode, undefined> | null>(null);
    useEffect(() => {
        async function loadGraph() {
            try {
                const response = await fetch("/graph.json");
                if (!response.ok) throw new Error("Failed to load graph data");

                const data: GraphData = await response.json();
                console.log("Graph Data:", data);

                const container = containerRef.current;
                if (!container) return;
                 const width = container.clientWidth || 500;
                 const height = container.clientHeight || 500;
            // const width = 928;
            // const height = 680;

                const color = d3.scaleOrdinal(d3.schemeCategory10);
                const links = data.links.map(d => ({ ...d }));
                const nodes: GraphNode[] = data.nodes.map(d => ({ ...d }));
           
                simulationRef.current = d3.forceSimulation<GraphNode>(nodes)
                        .force("link", d3.forceLink<GraphNode, Link>(links)
                              .id(d => d.id)
                              .distance(20) // **✅ کوتاه‌تر کردن لینک‌ها**
                        )
                        .force("charge", d3.forceManyBody().strength(-10)) // **✅ کاهش نیروی دافعه**
                        .force("collide", d3.forceCollide(15)) // **✅ جلوگیری از همپوشانی نودها**
                        .force("center", d3.forceCenter(width / 2, height / 2).strength(100)) // **✅ افزایش تمرکز در مرکز**
                        .force("boundary", function (alpha) {
                              const radius = Math.min(width, height) / 20 - 20; // **✅ شعاع دایره با حاشیه ۲۰ پیکسل**
                              nodes.forEach(function (d) {
                                    const x = d.x! - width / 2;
                                    const y = d.y! - height / 2;
                                    const distance = Math.sqrt(x * x + y * y);
                                    if (distance > radius) {
                                    const angle = Math.atan2(y, x);
                                    d.x = width / 2 + radius * Math.cos(angle);
                                    d.y = height / 2 + radius * Math.sin(angle);
                                    }
                              });
                        })
                        .on("tick", () => console.log("Tick:", nodes));


                const svg = d3.create("svg")
                .attr("width", "100%")
                .attr("height", "100%")
                  //   .attr("width", width)
                  //   .attr("height", height)
                  .attr("viewBox", `0 0 ${width} ${height}`)
                  // .attr("viewBox", [-width / 2, -height / 2, width, height])
                    .attr("preserveAspectRatio", "xMidYMid meet")
                   //.attr("style", "max-width: 100%; height: auto;");
                   //.attr("style", "display: expand;align-items:center;  border-radius: 00%; background: #f9fafb;");

               // ✅ دایره‌ی پس‌زمینه برای نمایش بهتر گراف
                svg.append("circle")
                    .attr("cx", width / 2)
                    .attr("cy", height / 2)
                    .attr("r", Math.min(width, height) / 2.5)
                    .attr("fill", "rgba(0,0,255,0.1)")
                    .attr("stroke", "blue")
                    .attr("strokeWidth", 2);

                const linkSelection = svg.append("g")
                    .attr("stroke", "#999")
                    .attr("stroke-opacity", 0.6)
                    .selectAll("line")
                    .data(links)
                    .join("line")
                    .attr("strokeWidth", d => Math.sqrt(d.value));

                const nodeSelection = svg.append("g")
                    .attr("stroke", "#fff")
                    .attr("strokeWidth", 1.5)
                    .selectAll("circle")
                    .data(nodes)
                    .join("circle")
                    .attr("r", 5) // ✅ **افزایش اندازه نودها**
                    .attr("fill", d => color(d.group))
                    .call(d3.drag<SVGCircleElement, GraphNode>()
                        .on("start", dragstarted)
                        .on("drag", dragged)
                        .on("end", dragended) as any);

                nodeSelection.append("title").text(d => d.id);

                simulationRef.current.on("tick", () => {
                    linkSelection
                        .attr("x1", d => (d.source as GraphNode).x!)
                        .attr("y1", d => (d.source as GraphNode).y!)
                        .attr("x2", d => (d.target as GraphNode).x!)
                        .attr("y2", d => (d.target as GraphNode).y!);

                    nodeSelection
                        .attr("cx", d => d.x!)
                        .attr("cy", d => d.y!);
                });

                if (containerRef.current) {
                  containerRef.current.innerHTML = "";
                  containerRef.current.appendChild(svg.node()!);
                }
            } catch (error) {
                console.error("Error loading graph:", error);
            }
        }

       

        loadGraph();
    }, []);
    useEffect(() => {
      const handleResize = () => {
          const container = containerRef.current;
          if (!container) return;
          const width = container.clientWidth || 500;
          const height = container.clientHeight || 500;
  
          // به‌روزرسانی اندازه‌ها و موقعیت‌ها
          simulationRef.current?.force("center", d3.forceCenter(width / 2, height / 2).strength(0.5));
          // سایر به‌روزرسانی‌ها
      };
  
      window.addEventListener("resize", handleResize);
      return () => {
          window.removeEventListener("resize", handleResize);
      };
  }, []);
            setInterval(() => {
                  simulationRef.current?.alpha(0.1).restart(); // هر چند ثانیه دما را کمی بالا ببریم تا حرکت کند
            }, 1000);

            function dragstarted(event: d3.D3DragEvent<any, GraphNode, any>, d: GraphNode) {
                  if (!event.active) simulationRef.current?.alphaTarget(0.3).restart(); // ✅ ریست کردن `alpha`
                  d.fx = d.x;
                  d.fy = d.y;
              }
          
              function dragged(event: d3.D3DragEvent<any, GraphNode, any>, d: GraphNode) {
                  d.fx = event.x;
                  d.fy = event.y;
              }
          
              function dragended(event: d3.D3DragEvent<any, GraphNode, any>, d: GraphNode) {
                  if (!event.active) simulationRef.current?.alphaTarget(0);
                  d.fx = undefined; // ✅ حالا گره‌ها بعد از رها شدن دوباره آزاد می‌شوند
                  d.fy = undefined;
              }
          
    return (
        <div ref={containerRef} className="w-full h-[500px] flex justify-center items-center rounded-full overflow-hidden bg-gray-100 shadow-lg">
            {/* این `div` گراف را درون خودش می‌گیرد */}
        </div>
    );
};

export default BlockchainGraph2;
