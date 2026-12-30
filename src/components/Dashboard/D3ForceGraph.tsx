import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import './D3ForceGraph.css';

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

  useEffect(() => {
    if (!graphRef.current) return;

    // ابعاد کانتینر والد
    const container = graphRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const centerX = width / 2;
    const centerY = height / 2;

    // ایجاد SVG
    const svg = d3.select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .style("background", "none");

    const graphGroup = svg.append("g");

    // تولید گره‌ها - تعداد کمتر برای تمرکز بهتر
    const numNodes = 150;
    const nodes: Node[] = Array.from({ length: numNodes }, (_, i) => ({
      id: i,
      x: centerX + (Math.random() - 0.5) * width * 0.2, // شروع از مرکز
      y: centerY + (Math.random() - 0.5) * height * 0.2,
      radius: Math.random() * 3 + 3 // اندازه‌های معقول‌تر
    }));

    // تولید یال‌ها
    const links: Link[] = Array.from({ length: numNodes }, () => {
      const source = nodes[Math.floor(Math.random() * numNodes)];
      const target = nodes[Math.floor(Math.random() * numNodes)];
      return { source, target };
    }).filter(link => link.source.id !== link.target.id);

    // شبیه‌سازی نیرو با تنظیمات جدید
    const simulation = d3.forceSimulation<Node>(nodes)
      .force("charge", d3.forceManyBody<Node>().strength(-50)) // نیروی دافعه کمتر
      .force("center", d3.forceCenter(centerX, centerY).strength(0.1))
      .force("collision", d3.forceCollide<Node>().radius(d => d.radius + 1).strength(0.8))
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(20).strength(0.2))
      .force("x", d3.forceX(centerX).strength(0.05))
      .force("y", d3.forceY(centerY).strength(0.05))
      .alphaDecay(0.001) // کاهش آهسته‌تر انرژی
      .alphaTarget(1.5); // سطح انرژی پایه

    // رسم یال‌ها
    const link = graphGroup.selectAll<SVGLineElement, Link>(".link")
      .data(links)
      .enter().append("line")
      .attr("class", "link")
      .style("stroke", "#3B82F6") // آبی روشن‌تر
      .style("stroke-opacity", 0.2)
      .style("strokeWidth", 1);

    // رسم گره‌ها
    const node = graphGroup.selectAll<SVGCircleElement, Node>(".node")
      .data(nodes)
      .enter().append("circle")
      .attr("class", "node")
      .attr("r", d => d.radius)
      .style("fill", "#1D4ED8") // آبی تیره‌تر
      .style("opacity", 0.8)
      .call(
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

    // به‌روزرسانی موقعیت در هر فریم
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

    // ریسپانسیو کردن گراف
    const handleResize = () => {
      if (!graphRef.current) return;
      const newWidth = graphRef.current.clientWidth;
      const newHeight = graphRef.current.clientHeight;
      
      svg.attr("width", newWidth).attr("height", newHeight);
      simulation.force("center", d3.forceCenter(newWidth / 2, newHeight / 2));
      simulation.restart();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      simulation.stop();
    };
  }, []);

  return <div className="graph-container" ref={graphRef}></div>;
};

export default D3ForceGraph;