import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import '../Dashboard/D3ForceGraph.css';

interface Node {
  id: number;
  x: number;
  y: number;
  radius: number;
  fx?: number | null;
  fy?: number | null;
}

interface Link {
  source: Node;
  target: Node;
}

const D3ForceGraph: React.FC = () => {
  const graphRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!graphRef.current) return;

    let width = graphRef.current.clientWidth;
    let height = window.innerHeight * 0.9;
    const centerX = width / 2;
    const centerY = height / 2;

    const svg = d3.select(graphRef.current)
      .append("svg")
      .attr("ref", svgRef)
      .attr("width", "100%")
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .style("background", "none");

    const numNodes = 200;
    const nodes: Node[] = Array.from({ length: numNodes }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 3 + 5
    }));

    const links: Link[] = Array.from({ length: numNodes * 0.5 }, () => ({
      source: nodes[Math.floor(Math.random() * numNodes)],
      target: nodes[Math.floor(Math.random() * numNodes)]
    }));

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("charge", d3.forceManyBody<Node>().strength(-60))
      .force("center", d3.forceCenter(centerX, centerY))
      .force("collision", d3.forceCollide<Node>().radius(d => d.radius + 2))
      .force("link", d3.forceLink<Node, Link>(links).distance(10).strength(0.5))
      .force("x", d3.forceX(centerX).strength(0.1))
      .force("y", d3.forceY(centerY).strength(0.1))
      .alphaDecay(0.00001);

    const link = svg.selectAll<SVGLineElement, Link>(".link")
      .data(links)
      .enter().append("line")
      .attr("class", "link")
      .style("stroke", "#1E40AF")
      .style("stroke-opacity", 0.5);

    const node = svg.selectAll<SVGCircleElement, Node>(".node")
      .data(nodes)
      .enter().append("circle")
      .attr("class", "node")
      .attr("r", d => d.radius)
      .style("fill", "#007BFF")
      .style("opacity", 0.9);

    node.call(
      d3.drag<SVGCircleElement, Node>()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
    );

    simulation.on("tick", () => {
      node
        .attr("cx", d => d.x)
        .attr("cy", d => d.y);

      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);
    });

    const handleResize = () => {
      if (!graphRef.current) return;
      width = graphRef.current.clientWidth;
      height = window.innerHeight * 0.9;
      svg
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("height", height);
      simulation.force("center", d3.forceCenter(width / 2, height / 2));
      simulation.alpha(1).restart();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      simulation.stop();
      d3.select(graphRef.current).selectAll("*").remove();
    };
  }, []);

  return <div className="w-full max-w-[900px] mx-auto" ref={graphRef}></div>;
};

export default D3ForceGraph;
