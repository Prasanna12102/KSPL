import React, { useState } from 'react';
import './AboutUs.css';

const data = [
  {
    question: "Our Profile",
    answer: `Kakinada Seaports Limited started port operations from 1999.
As a Corporate philosophy, Kakinada Seaports Limited has always embraced modern practices, systems, and technology to excel in Port Management.

Kakinada Seaports Limited is:
- ISO 9001, ISO 14001 & OHSAS 18001 Certified
- ISPS Certified Port

General guiding lights:
• TQM - Total Quality Management
• Teamwork & Innovative Practices
• Maintain Safety and Environment
• Deliver Value for Money`,
  },
  {
    question: "Our Vision",
    answer: `Kakinada Seaports Ltd aspires to position the port to meet challenges in a dynamic environment and ever-turbulent marketplace while offering performance and efficiency for port users.
    Our focus is on providing prompt, efficient, safe and integrated services to customers while maintaining world class industry standards with a commitment to socio-economic development of the Nation.`,
  },
  {
    question: "Our Team",
    answer: `Our Kakinada team is committed to meeting customer needs while ensuring safe working practices, supply chain management and environmental protection. Our constant goal is to provide prompt, efficient and safe integrated services to our shipping customers while maintaining world-class industry standards of excellence.

OUR EXECUTIVE TEAM:
Chairman & Managing Director
SRI . K V RAO

Chief Operating Officer
SRI. M MURALIDHAR

Chief Financial Officer
SRI . D SATYA RAJESH

Vice President, Operations
CAPT JACOB SATYARAJU
E-mail:capt@kakinadaseaports.in

Vice President, Business Strategy
SRI. M . MURALI KRISHNA
E-mail: murali@kakinadaseaports.in

Deputy General Manager, Business Development & Logistics
SRI. M.V. SUBRAHMANYAM
E-mail: mkt@kakinadaseaports.in`,
  },
  {
    question: "Our History",
    answer: `Kakinada Deep Water Port was commissioned by the Government of AP in November 1997 with a quay length of 610 Meters. The Kakinada Seaports took over operations when the port was privatized in 1999.
    Ten years later, the port was expanded to 2,500 meters of quay length for multi-product handling and stand-alone facility for off-shore supplies for deep sea exploration. At present the Port is fully geared up to handle 20 Million tons per annum with complete infrastructure in place.

`,
  },
  {
    question: "Port Connectivity",
    answer: `Road
NH 216 Passing through Kakinada
NH 6(Old #5) Connected by 60KM ADB Road
Rail
Kakinada is connected by a 20 KM Railway line to Howrah – Chennai Trunk line
Air
Rajahmundry Airport - 1 Hour
Visakhapatnam Airport - 2 1/2 Hours
Vijayawada Airport - 3 Hour
Pipeline
Natural Gas Grid of Andhra Pradesh
East West Pipe Line of Reliance
Products Pipelines for Edible Oil, Petroleum Products, FRM, Liquid Ammonia`,
  },
];

const AboutUs = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAccordion = (index) => {
    setActiveIndex(index === activeIndex ? null : index);
  };

  return (
    <div className="about-container">
      <h1 className="about-title">About Us</h1>
      <div className="about-intro">
        <p>
          Kakinada Deep Water Port was commissioned by the Government of Andhra Pradesh in November 1997 with a quay length of 610 meters. The Kakinada Seaports took over operations when the port was privatized in 1999. Ten years later, the port was expanded to 2,500 meters of quay length for multi-product handling and a stand-alone facility for off-shore supplies for deep sea exploration.
        </p>
        <p>
          On land, the port is surrounded by the districts of East and West Godavari, Krishna, Guntur and the entire Telangana region. Primary cargoes of this region include agricultural products, minerals, coal and fertilizers.
        </p>
        <p>
          As the volume of seaport traffic continues to grow, Kakinada has undertaken vigorous expansion programs to stay current with changing customer requirements and evolving industry standards.
        </p>
      </div>

      <div className="accordion">
        {data.map((item, index) => (
          <div key={index} className="accordion-item">
            <div
              className={`accordion-title ${activeIndex === index ? 'active' : ''}`}
              onClick={() => toggleAccordion(index)}
            >
              <span>{item.question}</span>
              <span>{activeIndex === index ? '-' : '+'}
              </span>
            </div>
            {activeIndex === index && (
              <div className="accordion-content">
                {item.answer.split('\n').map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AboutUs;

