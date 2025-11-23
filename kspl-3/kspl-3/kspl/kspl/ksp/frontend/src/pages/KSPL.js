// // src/pages/KSPL.js
// import React from "react";

// const styles = {
//   container: {
//     padding: "20px",
//     maxWidth: "1200px",
//     margin: "0 auto",
//     fontFamily: "Arial, sans-serif",
//   },
//   header: {
//     textAlign: "center",
//     marginBottom: "30px",
//   },
//   title: {
//     fontSize: "2.5rem",
//     color: "#003366",
//     marginBottom: "10px",
//   },
//   subtitle: {
//     fontSize: "1.2rem",
//     color: "#666",
//     marginBottom: "20px",
//   },
//   section: {
//     marginBottom: "40px",
//   },
//   sectionTitle: {
//     fontSize: "1.8rem",
//     color: "#003366",
//     borderBottom: "2px solid #003366",
//     paddingBottom: "10px",
//     marginBottom: "20px",
//   },
//   paragraph: {
//     fontSize: "1rem",
//     lineHeight: "1.6",
//     marginBottom: "15px",
//     color: "#333",
//   },
//   imageContainer: {
//     display: "flex",
//     justifyContent: "center",
//     flexWrap: "wrap",
//     gap: "20px",
//     marginBottom: "30px",
//   },
//   imageWrapper: {
//     width: "calc(33.33% - 20px)",
//     minWidth: "300px",
//     boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
//     borderRadius: "8px",
//     overflow: "hidden",
//     transition: "transform 0.3s ease",
//   },
//   image: {
//     width: "100%",
//     height: "auto",
//     display: "block",
//   },
//   imageCaption: {
//     padding: "10px",
//     backgroundColor: "#f8f8f8",
//     textAlign: "center",
//     fontSize: "0.9rem",
//     color: "#666",
//   },
//   factBox: {
//     backgroundColor: "#f0f7ff",
//     padding: "20px",
//     borderRadius: "8px",
//     marginBottom: "30px",
//     boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
//   },
//   factTitle: {
//     fontSize: "1.4rem",
//     color: "#003366",
//     marginBottom: "15px",
//   },
//   factList: {
//     listStyleType: "none",
//     padding: "0",
//   },
//   factItem: {
//     padding: "8px 0",
//     borderBottom: "1px solid #e0e0e0",
//     fontSize: "1rem",
//     display: "flex",
//     alignItems: "flex-start",
//   },
//   factIcon: {
//     marginRight: "10px",
//     color: "#003366",
//     fontSize: "1.2rem",
//   },
//   timeline: {
//     position: "relative",
//     maxWidth: "1200px",
//     margin: "0 auto",
//   },
//   timelineItem: {
//     padding: "10px 40px",
//     position: "relative",
//     backgroundColor: "inherit",
//     width: "50%",
//     left: "0",
//     marginBottom: "20px",
//   },
//   timelineContent: {
//     padding: "20px 30px",
//     backgroundColor: "#fff",
//     position: "relative",
//     borderRadius: "6px",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//   },
//   timelineYear: {
//     fontWeight: "bold",
//     color: "#003366",
//     marginBottom: "10px",
//   },
//   contactSection: {
//     backgroundColor: "#003366",
//     color: "#fff",
//     padding: "30px",
//     borderRadius: "8px",
//     marginTop: "40px",
//   },
//   contactTitle: {
//     fontSize: "1.8rem",
//     marginBottom: "20px",
//   },
//   contactInfo: {
//     display: "flex",
//     flexWrap: "wrap",
//     gap: "20px",
//   },
//   contactItem: {
//     flex: "1 1 300px",
//     padding: "15px",
//     backgroundColor: "rgba(255,255,255,0.1)",
//     borderRadius: "4px",
//   },
//   contactLabel: {
//     fontWeight: "bold",
//     marginBottom: "5px",
//   },
// };

// const KSPL = () => {
//   return (
//     <div style={styles.container}>
//       <div style={styles.header}>
//         <h1 style={styles.title}>Kakinada Sea Port Limited (KSPL)</h1>
//         <p style={styles.subtitle}>
//           A premier deep water port on the east coast of India
//         </p>
//       </div>

//       <div style={styles.imageContainer}>
//         <div style={styles.imageWrapper}>
//           <img
//             src="/kspl_images/kspl_port1.jpg"
//             alt="Kakinada Port View 1"
//             style={styles.image}
//           />
//           <div style={styles.imageCaption}>Cargo Vessels at Kakinada Port</div>
//         </div>
//         <div style={styles.imageWrapper}>
//           <img
//             src="/kspl_images/kspl_port2.jpg"
//             alt="Kakinada Port View 2"
//             style={styles.image}
//           />
//           <div style={styles.imageCaption}>COSCO Vessel at Kakinada Deep Water Port</div>
//         </div>
//         <div style={styles.imageWrapper}>
//           <img
//             src="/kspl_images/kspl_port4.jpg"
//             alt="Kakinada Port View 3"
//             style={styles.image}
//           />
//           <div style={styles.imageCaption}>Night Operations at Kakinada Port</div>
//         </div>
//       </div>

//       <div style={styles.section}>
//         <h2 style={styles.sectionTitle}>About Kakinada Sea Port</h2>
//         <p style={styles.paragraph}>
//           Kakinada Deep Water Port was commissioned by the Government of AP in November 1997 with a quay length of 610 Meters. The Kakinada Seaports took over operations when the port was privatized in 1999. Ten years later, the port was expanded to 2,500 meters of quay length for multi-product handling and stand-alone facility for off-shore supplies for deep sea exploration.
//         </p>
//         <p style={styles.paragraph}>
//           Kakinada Port is a large complex comprising Kakinada Anchorage Port, Kakinada Deep Water Port, Kakinada Fishing Harbour and Ship-Breaking Unit. Kakinada Anchorage Port has a century-long tradition.
//         </p>
//       </div>

//       <div style={styles.factBox}>
//         <h3 style={styles.factTitle}>Port Characteristics</h3>
//         <ul style={styles.factList}>
//           <li style={styles.factItem}>
//             <span style={styles.factIcon}>•</span> All-weather deep water port with a channel depth of 12 metres (39 ft)
//           </li>
//           <li style={styles.factItem}>
//             <span style={styles.factIcon}>•</span> Can handle vessels up to 50,000 DWT
//           </li>
//           <li style={styles.factItem}>
//             <span style={styles.factIcon}>•</span> Handled 10.81 million tonnes of cargo in 2010–2011
//           </li>
//           <li style={styles.factItem}>
//             <span style={styles.factIcon}>•</span> Expanded to 2,500 meters of quay length for multi-product handling
//           </li>
//           <li style={styles.factItem}>
//             <span style={styles.factIcon}>•</span> Stand-alone facility for off-shore supplies for deep sea exploration
//           </li>
//         </ul>
//       </div>

//       <div style={styles.section}>
//         <h2 style={styles.sectionTitle}>Location & Surroundings</h2>
//         <p style={styles.paragraph}>
//           On land, the port is surrounded by the districts of East and West Godavari, Krishna, Guntur and the entire Telangana region. Primary cargoes of this region include agricultural products, minerals, coal and fertilizers.
//         </p>
//         <div style={styles.imageContainer}>
//           <div style={styles.imageWrapper}>
//             <img
//               src="/kspl_images/kspl_port5.jpg"
//               alt="Port Layout"
//               style={styles.image}
//             />
//             <div style={styles.imageCaption}>Aerial View of Port Layout</div>
//           </div>
//         </div>
//       </div>

//       <div style={styles.section}>
//         <h2 style={styles.sectionTitle}>Historical Significance</h2>
//         <p style={styles.paragraph}>
//           Kakinada (then known as Cocanada) was a significant port in the Godavari district during the British colonial period. In early 20th century, it served as a crucial centre for trade, facilitating commerce within the district, its neighboring regions to the north and south, and an extensive hinterland that included parts of the Nizam's Dominions.
//         </p>
//         <p style={styles.paragraph}>
//           By 1915, the port had two operational lighthouses at Vakalapudi and the Sacramento Shoal. The port was managed by the Cocanada Port Conservancy Board, chaired by the district Collector. The board maintained port infrastructure, including dredgers and groins, using funds from landing and shipping dues, as well as rents collected within port limits.
//         </p>
//         <p style={styles.paragraph}>
//           Cocanada's port activities attracted a number of vessels, including British India Steam Navigation Company steamers, Asiatic Steam Navigation Company boats, Clan Line steamers, and occasional ships from Austrian Lloyd and Venetian companies. The export of rice and cheroots formed a significant part of the trade conducted at the port.
//         </p>
//       </div>

//       <div style={styles.section}>
//         <h2 style={styles.sectionTitle}>Future Development</h2>
//         <p style={styles.paragraph}>
//           A new port named, Kakinada Gateway port is under construction in Kakinada district. This will be the third port in Kakinada district, with a proposed cargo handling capacity of 16 million tonnes of cargo.
//         </p>
//         <p style={styles.paragraph}>
//           As the volume of seaport traffic continues to grow, Kakinada has undertaken vigorous expansion programs to stay current with changing customer requirements and evolving industry standards.
//         </p>
//       </div>

//       <div style={styles.contactSection}>
//         <h2 style={styles.contactTitle}>Contact Information</h2>
//         <div style={styles.contactInfo}>
//           <div style={styles.contactItem}>
//             <div style={styles.contactLabel}>Address:</div>
//             <p>Kakinada Sea Port Limited, Kakinada, Andhra Pradesh, India</p>
//           </div>
//           <div style={styles.contactItem}>
//             <div style={styles.contactLabel}>Website:</div>
//             <p>www.kakinadaseaports.in</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KSPL;

