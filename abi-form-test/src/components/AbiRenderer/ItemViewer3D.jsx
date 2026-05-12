import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF, PresentationControls, Clone, Center } from "@react-three/drei";
import * as THREE from "three";

// 1. TẦNG BẢO MẬT & XỬ LÝ DỮ LIỆU ĐẦU VÀO
const parseIpfsUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("ipfs://")) {
    return url.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
  }
  return url;
};

// Component Placeholder chống vỡ giao diện
const LoadingPlaceholder = ({ imageUrl }) => (
  <div
    style={{
      position: "relative",
      width: "100%",
      height: "100%",
      backgroundColor: "#111",
    }}
  >
    {imageUrl && (
      <img
        src={imageUrl}
        alt="loading fallback"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(15px)",
          transform: "scale(1.1)",
          opacity: 0.5,
        }}
      />
    )}
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        color: "#fff",
        fontWeight: "bold",
        zIndex: 10,
      }}
    >
      Đang tải 3D...
    </div>
  </div>
);

// 2. TẦNG XỬ LÝ ĐỒ HỌA SÂU (SHADER & GPU)
function Model({ url, power }) {
  const { scene } = useGLTF(url);

  const injectMaterial = (child) => {
    if (power && Number(power) >= 5000 && child.isMesh) {
       child.material = child.material.clone();
       child.material.emissive = new THREE.Color(0xff0000);
       child.material.emissiveIntensity = 2;
       child.material.needsUpdate = true;
    }
  };

  return <Clone object={scene} inject={injectMaterial} />;
}

// 3. TẦNG GIAO DIỆN CHÍNH (XUẤT RA LUỒNG RENDER)
export default function ItemViewer3D({ animationUrl, fallbackImage, power }) {
  const safeModelUrl = parseIpfsUrl(animationUrl);
  const safeImageUrl = parseIpfsUrl(fallbackImage);

  if (!safeModelUrl && !safeImageUrl) {
    return (
      <div
        style={{
          width: "100%",
          height: "250px",
          backgroundColor: "#e0e0e0",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#757575",
          fontWeight: "bold",
        }}
      >
        📦 Không có dữ liệu
      </div>
    );
  }

  if (!safeModelUrl) {
    return (
      <img
        src={safeImageUrl}
        alt="item 2d"
        style={{
          width: "100%",
          height: "250px",
          objectFit: "cover",
          borderRadius: "8px",
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: "100%",
        height: "250px",
        backgroundColor: "#222",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      <Suspense fallback={<LoadingPlaceholder imageUrl={safeImageUrl} />}>
        <Canvas shadows dpr={1} camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={1} />
          <directionalLight position={[10, 10, 10]} intensity={1.5} />
          <directionalLight position={[-10, -10, -10]} intensity={0.5} />

          <PresentationControls
            speed={1.5}
            global
            zoom={0.7}
            polar={[-0.1, Math.PI / 4]}
          >
            <Center>
              <group scale={1} position={[0, -1, 0]}>
                <Model url={safeModelUrl} power={power} />
              </group>
            </Center>
          </PresentationControls>
        </Canvas>
      </Suspense>
    </div>
  );
}
