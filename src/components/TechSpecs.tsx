
import React from 'react';
import { Server, Database, Shield, Zap, Clock, Globe } from 'lucide-react';

const TechSpecs = () => {
  const specs = [
    { icon: Server, label: 'Infrastructure', value: 'Multi-Region Cloud', color: 'text-branding-red' },
    { icon: Database, label: 'Processing', value: '1M+ Events/sec', color: 'text-branding-purple' },
    { icon: Shield, label: 'Security', value: 'Military-Grade', color: 'text-branding-red' },
    { icon: Zap, label: 'Response Time', value: '<0.5ms', color: 'text-branding-purple' },
    { icon: Clock, label: 'Uptime', value: '99.99% SLA', color: 'text-branding-red' },
    { icon: Globe, label: 'Coverage', value: 'Global CDN', color: 'text-branding-purple' },
  ];

  return (
    <section className="py-12 px-4 bg-branding-dark/30 border-y border-branding-purple/10">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gradient-purple mb-2">Technical Excellence</h3>
          <p className="text-gray-400">Built on enterprise-grade infrastructure</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {specs.map((spec, index) => (
            <div 
              key={index} 
              className="text-center p-4 glass-card hover:scale-105 transition-transform duration-300"
            >
              <spec.icon className={`h-8 w-8 mx-auto mb-3 ${spec.color}`} />
              <div className="text-white font-semibold text-sm mb-1">{spec.value}</div>
              <div className="text-gray-400 text-xs">{spec.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechSpecs;
