// BlockchainGraph.tsx
import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

// Define the Node and Link types
interface Node {
  id: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

interface Link {
  source: string | Node;
  target: string | Node;
  value: number;
}

// Accept walletId as a prop
interface BlockchainGraphProps {
  walletId: string;
}

const BlockchainGraph: React.FC<BlockchainGraphProps> = ({ walletId }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  let simulation: d3.Simulation<Node, Link>;

  useEffect(() => {
    async function loadGraph() {
      const response = await fetch('/BinanceData.json'); // replace with actual API endpoint or path
      const data: { result: any[] } = await response.json();

      const transactions = data.result;
      const nodesMap = new Map<string, Node>();
      const links: Link[] = [];

      // Process data (you can filter by walletId here if necessary)
      transactions.forEach((tx) => {
        if (!nodesMap.has(tx.from)) nodesMap.set(tx.from, { id: tx.from });
        if (!nodesMap.has(tx.to)) nodesMap.set(tx.to, { id: tx.to });
        links.push({ source: tx.from, target: tx.to, value: +tx.value });
      });

      const nodes = Array.from(nodesMap.values());

      const svg = d3.select(svgRef.current)
        .attr("width", 1000)
        .attr("height", 600);

      simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id((d: any) => d.id))
        .force("charge", d3.forceManyBody().strength(-300))
        .force("center", d3.forceCenter(500, 300));

      const link = svg.append("g")
        .selectAll("line")
        .data(links)
        .enter().append("line")
        .attr("stroke", "#999")
        .attr("stroke-opacity", 0.6)
        .attr("strokeWidth", d => Math.sqrt(d.value / 1e15));

      const node = svg.append("g")
        .selectAll("circle")
        .data(nodes)
        .enter().append("circle")
        .attr("r", 6)
        .attr("fill", "#1f77b4")
        .call(d3.drag<any, Node>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended));

      const labels = svg.append("g")
        .selectAll("text")
        .data(nodes)
        .enter().append("text")
        .text(d => d.id.substring(0, 1) + "...")
        .attr("x", 12)
        .attr("y", 3);

      simulation.on("tick", () => {
        link.attr("x1", d => (d.source as Node).x!)
          .attr("y1", d => (d.source as Node).y!)
          .attr("x2", d => (d.target as Node).x!)
          .attr("y2", d => (d.target as Node).y!);

        node.attr("cx", d => d.x!)
          .attr("cy", d => d.y!);

        labels.attr("x", d => d.x!)
          .attr("y", d => d.y!);
      });
    }

    function dragstarted(event: d3.D3DragEvent<any, Node, any>, d: Node) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: d3.D3DragEvent<any, Node, any>, d: Node) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: d3.D3DragEvent<any, Node, any>, d: Node) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    loadGraph();
  }, [walletId]); // Run again if walletId changes

  return <svg ref={svgRef}></svg>;
};

export default BlockchainGraph;
