'use client'
import React, { useState, useRef, useEffect } from "react";
import Quagga from "quagga";

const Scanner = ({onClose, setData}) => {
  const [scannedCode, setScannedCode] = useState("");
  const [product, setProduct] = useState(null);
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const scannerRef = useRef(null); 
  console.log("price", price)
  console.log("quantity", quantity)
  const fetchProductData = async (barcode) => {
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
      );
      const result = await res.json();

      if (result.status === 1) {
        setProduct(result.product);
        setError("");
      } else {
        setProduct(null);
        setError("Item not found");
      }
    } catch (err) {
      setProduct(null);
      setError("Fetch error");
    }
  };

  useEffect(() => {
    Quagga.init(
      {
        inputStream: {
          type: "LiveStream",
          target: scannerRef.current,
          constraints: {
            facingMode: "environment",
          },
        },
        decoder: {
          readers: [
            "ean_reader",
            "ean_8_reader",
            "code_128_reader",
            "upc_reader",
            "upc_e_reader",
          ],
        },
      },
      (err) => {
        if (!err) Quagga.start();
      }
    );

    Quagga.onDetected((data) => {
      const code = data.codeResult.code;
      if (code && code !== scannedCode) {
        setScannedCode(code);
        fetchProductData(code);
      }
    });

    return () => {
      Quagga.stop();
      Quagga.offDetected();
    };
  }, [scannedCode]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      Quagga.decodeSingle(
        {
          src: reader.result,
          numOfWorkers: 0,
          decoder: {
            readers: [
              "ean_reader",
              "ean_8_reader",
              "code_128_reader",
              "upc_reader",
              "upc_e_reader",
            ],
          },
        },
        (result) => {
          if (result?.codeResult) {
            const code = result.codeResult.code;
            setScannedCode(code);
            fetchProductData(code);
          } else {
            setProduct(null);
            setError("Item not found");
          }
        }
      );
    };
    reader.readAsDataURL(file);
  };

    const onSave = () => {

    if (price === "" || Number(price) <= 0) {
        alert("Price must be greater than 0");
        return;
    }

    // if (quantity === "" || Number(quantity) <= 0) {
    //     alert("Quantity must be greater than 0");
    //     return;
    // }

    const currentData =
        JSON.parse(localStorage.getItem("product_list")) || { data: [] };

    const newItem = {
        name: `${product?.product_name || ""} ${product?.quantity || ""}`.trim(),
        price: Number(price),
        quantity: Number(quantity),
        total: Number(price) * Number(quantity),
    };

    const updatedData = {
        ...currentData,
        data: [...currentData.data, newItem],
    };

    localStorage.setItem("product_list", JSON.stringify(updatedData));
    setData(updatedData);
    onClose();
    };


  return (
    <div className="p-4 absolute bg-[rgba(0,0,0,0.9)] left-0 top-0 w-screen h-full z-9999">
        {/* CAMERA + PRODUCT IMAGE */}
        <div className="relative h-full" >
            {/* Camera */}
            <div
                ref={scannerRef}
                className="
                    relative
                    w-full
                    max-w-md
                    mx-auto
                    aspect-4/3
                    overflow-hidden
                    rounded-2xl
                    border
                    bg-black
                "
            />
             {error && <p style={{ color: "red" }}>{error}</p>}
            {/* Info */}
            <div className="mt-4 flex gap-2">
               
                {/* Product Image */}
                <div className="text-white"
                style={{
                    width: "80px",
                    height: "80px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "",
                }}
                >
                {product?.image_front_url ? (
                    <img
                    src={product.image_front_url}
                    alt={product.product_name}
                    style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain",
                    }}
                    />
                ) : (
                    <span>N/A</span>
                )}
                </div>
                <div className="text-white">
                    <p><strong>Barcode:</strong> {scannedCode || "-"} </p>
                    <p><strong>Name:</strong> {product?.product_name || "-"} {product?.quantity || ""}</p>
                    <p><strong>Categories:</strong> {product?.categories || "-"}</p>
                </div>
            </div>
            <div className="py-4">
                <div>
                    <label className="block text-white font-bold" htmlFor="price">Price:</label>
                    <input
                        id="price"
                        value={price}
                        onChange={(e)=> setPrice(e.target.value)}
                        className="border bg-white rounded-xl px-4 h-10 w-full"
                        type="number" 
                        placeholder="Enter Price Here..."
                    />
                </div>
                <div>
                    <label className="block text-white font-bold" htmlFor="quantity">Quantity:</label>
                    <input
                        id="quantity"
                        value={quantity}
                        onChange={(e)=> setQuantity(e.target.value)}
                        className="border bg-white rounded-xl px-4 h-10 w-full"
                        type="number"
                        placeholder="Enter Price Here..."
                    />
                </div>
                
            </div>
            <div className="absolute bottom-0 w-full flex gap-2">
                <button 
                    onClick={()=> onClose()}
                    className="bg-red-500 text-white rounded-2xl px-4">
                        X
                </button>
                <button 
                    className="py-2 w-full  rounded-xl bg-blue-600 text-white font-bold"
                    onClick={onSave}
                >
                    Okay
            </button>
            </div>
            
           
        </div>
    </div>
  );
};

export default Scanner
