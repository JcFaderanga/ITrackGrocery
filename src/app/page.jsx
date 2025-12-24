'use client'
import React, { useState, useEffect } from "react";
import Scanner from "@/components/Scanner";
import Nav from "@/components/Nav";

const Home = () => {
  const [isScanner, setIsScanner] = useState(false);
  const [data, setData] = useState({ data: [] });
  const [editingIndex, setEditingIndex] = useState(null);
  const [editItem, setEditItem] = useState(null);

  // ✅ total calculation
  const itemTotal = data.data.reduce(
    (sum, item) => sum + (Number(item.total) || 0),
    0
  );

  // ✅ load once
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("product_list"));
    if (stored?.data) setData(stored);
  }, []);

  // ✅ persist helper
  const persist = (updatedData) => {
    setData(updatedData);
    localStorage.setItem("product_list", JSON.stringify(updatedData));
  };

  // ✅ remove item
  const removeItem = (index) => {
    const updated = {
      data: data.data.filter((_, i) => i !== index),
    };
    persist(updated);
  };

  // ✅ save edited item
  const saveEdit = (index) => {
    const updatedItems = [...data.data];
    const updated = {
      ...editItem,
      price: Number(editItem.price),
      quantity: Number(editItem.quantity),
      total: Number(editItem.price) * Number(editItem.quantity),
    };

    updatedItems[index] = updated;
    persist({ data: updatedItems });

    setEditingIndex(null);
    setEditItem(null);
  };

  return (
    <div className="p-4 space-y-4">

      {data.data.length > 0 ? (
        data.data.map((item, i) => (
          <div
            key={i}
            className="border rounded-xl p-3 flex flex-col gap-2"
          >
            {editingIndex === i ? (
              <>
                <input
                  className="border rounded px-2 h-9"
                  value={editItem.name}
                  onChange={(e) =>
                    setEditItem({ ...editItem, name: e.target.value })
                  }
                />

                <input
                  type="number"
                  className="border rounded px-2 h-9"
                  value={editItem.price}
                  onChange={(e) =>
                    setEditItem({ ...editItem, price: e.target.value })
                  }
                />

                <input
                  type="number"
                  className="border rounded px-2 h-9"
                  value={editItem.quantity}
                  onChange={(e) =>
                    setEditItem({ ...editItem, quantity: e.target.value })
                  }
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => saveEdit(i)}
                    className="bg-green-600 text-white px-3 py-1 rounded"
                  >
                    ✔ Save
                  </button>

                  <button
                    onClick={() => {
                      setEditingIndex(null);
                      setEditItem(null);
                    }}
                    className="bg-gray-400 text-white px-3 py-1 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <strong
                  className="cursor-pointer"
                  onClick={() => {
                    setEditingIndex(i);
                    setEditItem(item);
                  }}
                >
                  {item.name}
                </strong>

                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setEditingIndex(i);
                    setEditItem(item);
                  }}
                >
                  Each: ₱{item.price.toLocaleString()}
                </div>

                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setEditingIndex(i);
                    setEditItem(item);
                  }}
                >
                  Quantity: {item.quantity}
                </div>

                <strong>
                  Total: ₱{item.total.toLocaleString()}
                </strong>

                <button
                  onClick={() => removeItem(i)}
                  className="mt-2 bg-red-600 text-white px-3 py-1 rounded w-fit"
                >
                  Remove
                </button>
              </>
            )}
          </div>
        ))
      ) : (
        <span>NO DATA AVAILABLE</span>
      )}

      {isScanner && (
        <Scanner
          onClose={() => setIsScanner(false)}
          setData={setData}
        />
      )}

      <Nav
        onClick={() => setIsScanner(true)}
        total={itemTotal}
      />
    </div>
  );
};

export default Home;
