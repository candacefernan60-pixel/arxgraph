import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  size: number;
  color?: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
}

interface ForceDirectedGraphProps {
  simplified?: boolean;
  legalMode?: boolean;
}

const ForceDirectedGraph: React.FC<ForceDirectedGraphProps> = ({ simplified = false, legalMode = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous graph
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Set up dimensions
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    // Create data based on mode
    const nodes: Node[] = legalMode 
      ? createLegalNodes(simplified) 
      : createRegularNodes(simplified);
    
    const links: Link[] = legalMode 
      ? createLegalLinks(nodes, simplified)
      : createRegularLinks(nodes, simplified);

    // Create simulation
    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(100))
      .force("charge", d3.forceManyBody<Node>().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("x", d3.forceX(width / 2).strength(0.05))
      .force("y", d3.forceY(height / 2).strength(0.05));

    // Create SVG elements
    const link = svg.append("g")
      .attr("stroke", legalMode ? "#999" : "#6baed6")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value));

    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", d => d.size || 8)
      .attr("fill", d => d.color || (legalMode ? "#e6550d" : "#3182bd"))
      .call(drag(simulation) as any);

    // Add labels
    if (!simplified) {
      node.append("title")
        .text(d => d.id);
      
      const labels = svg.append("g")
        .attr("class", "labels")
        .selectAll("text")
        .data(nodes)
        .join("text")
        .attr("dx", 12)
        .attr("dy", 4)
        .text(d => d.id)
        .style("font-size", "10px")
        .style("fill", legalMode ? "#333" : "#fff");

      simulation.on("tick", () => {
        labels
          .attr("x", d => d.x || 0)
          .attr("y", d => d.y || 0);
      });
    }

    // Update positions on simulation tick
    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as Node).x || 0)
        .attr("y1", d => (d.source as Node).y || 0)
        .attr("x2", d => (d.target as Node).x || 0)
        .attr("y2", d => (d.target as Node).y || 0);

      node
        .attr("cx", d => d.x || 0)
        .attr("cy", d => d.y || 0);
    });

    // Drag functions
    function drag(simulation: d3.Simulation<Node, undefined>) {
      function dragstarted(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      }
      
      function dragged(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        d.fx = event.x;
        d.fy = event.y;
      }
      
      function dragended(event: d3.D3DragEvent<SVGCircleElement, Node, Node>, d: Node) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }
      
      return d3.drag<SVGCircleElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
      simulation.stop();
    };
  }, [simplified, legalMode]);

  return <svg ref={svgRef} width="100%" height="100%" />;
};

// Helper functions to create different node/link configurations
function createRegularNodes(simplified: boolean): Node[] {
  const baseNodes: Node[] = [
    { id: "Wallet", size: 12, color: "#3182bd" },
    { id: "Blockchain", size: 10, color: "#6baed6" },
    { id: "Node 1", size: 8 },
    { id: "Node 2", size: 8 },
    { id: "Node 3", size: 8 },
    { id: "Exchange", size: 10, color: "#9ecae1" },
  ];

  return simplified ? [baseNodes[0], baseNodes[1], baseNodes[5]] : baseNodes;
}

function createRegularLinks(nodes: Node[], simplified: boolean): Link[] {
  if (simplified) {
    return [
      { source: nodes[0], target: nodes[1], value: 2 },
      { source: nodes[0], target: nodes[2], value: 1 },
    ];
  }
  
  return [
    { source: nodes.find(n => n.id === "Wallet")!, target: nodes.find(n => n.id === "Blockchain")!, value: 3 },
    { source: nodes.find(n => n.id === "Wallet")!, target: nodes.find(n => n.id === "Exchange")!, value: 2 },
    { source: nodes.find(n => n.id === "Blockchain")!, target: nodes.find(n => n.id === "Node 1")!, value: 1 },
    { source: nodes.find(n => n.id === "Blockchain")!, target: nodes.find(n => n.id === "Node 2")!, value: 1 },
    { source: nodes.find(n => n.id === "Blockchain")!, target: nodes.find(n => n.id === "Node 3")!, value: 1 },
  ];
}

function createLegalNodes(simplified: boolean): Node[] {
  const baseNodes: Node[] = [
    { id: "Your Wallet", size: 12, color: "#e6550d" },
    { id: "Legal System", size: 12, color: "#fd8d3c" },
    { id: "Regulatory Node", size: 10 },
    { id: "Compliance Check", size: 10 },
    { id: "Audit Trail", size: 10 },
    { id: "Transaction DB", size: 10, color: "#fdae6b" },
  ];

  return simplified ? [baseNodes[0], baseNodes[1], baseNodes[5]] : baseNodes;
}

function createLegalLinks(nodes: Node[], simplified: boolean): Link[] {
  if (simplified) {
    return [
      { source: nodes[0], target: nodes[1], value: 2 },
      { source: nodes[0], target: nodes[2], value: 1 },
    ];
  }
  
  return [
    { source: nodes.find(n => n.id === "Your Wallet")!, target: nodes.find(n => n.id === "Legal System")!, value: 3 },
    { source: nodes.find(n => n.id === "Your Wallet")!, target: nodes.find(n => n.id === "Transaction DB")!, value: 2 },
    { source: nodes.find(n => n.id === "Legal System")!, target: nodes.find(n => n.id === "Regulatory Node")!, value: 1 },
    { source: nodes.find(n => n.id === "Legal System")!, target: nodes.find(n => n.id === "Compliance Check")!, value: 1 },
    { source: nodes.find(n => n.id === "Legal System")!, target: nodes.find(n => n.id === "Audit Trail")!, value: 1 },
  ];
}

export default ForceDirectedGraph;