import React, { useState, useRef, useEffect } from 'react';
import { Camera, Save, X, RefreshCw, Shirt, Image as ImageIcon, Upload, Edit2 } from 'lucide-react';
import { Character, WardrobeItem, ItemType } from '../types';

interface MirrorWardrobeProps {
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
}

const MirrorWardrobe: React.FC<MirrorWardrobeProps> = ({ character, setCharacter }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemType, setItemType] = useState<ItemType>('torso');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    if (isCameraActive && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [isCameraActive, stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      setIsCameraActive(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, [stream]);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const imageDataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(imageDataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const saveRenamedItem = (id: string) => {
    if (!editName.trim()) {
      setEditingId(null);
      return;
    }
    setCharacter(prev => ({
      ...prev,
      wardrobe: prev.wardrobe.map(item => item.id === id ? { ...item, name: editName } : item)
    }));
    setEditingId(null);
  };

  const saveItem = () => {
    if (!capturedImage || !itemName.trim()) return;

    const newItem: WardrobeItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: itemName,
      type: itemType,
      imageUrl: capturedImage,
      scannedAt: new Date().toISOString(),
      rarity: 'common' // Default rarity
    };

    setCharacter(prev => ({
      ...prev,
      wardrobe: [newItem, ...prev.wardrobe]
    }));

    setCapturedImage(null);
    setItemName('');
  };

  const equipItem = (item: WardrobeItem) => {
    setCharacter(prev => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [item.type]: item.id
      }
    }));
  };

  const deleteItem = (id: string) => {
    setCharacter(prev => {
      const newWardrobe = prev.wardrobe.filter(i => i.id !== id);
      const newEquipped = { ...prev.equipped };
      // Unequip if deleted
      Object.keys(newEquipped).forEach(key => {
        if (newEquipped[key as ItemType] === id) {
          newEquipped[key as ItemType] = undefined;
        }
      });
      return { ...prev, wardrobe: newWardrobe, equipped: newEquipped };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-cyber text-blue-400">SMART_MIRROR</h2>
          <p className="text-xs text-slate-400 font-mono">Scan and digitize your physical gear</p>
        </div>
        <div className="flex gap-2">
          <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-cyber text-xs transition-all bg-purple-500/20 text-purple-400 border border-purple-500/50 hover:bg-purple-500 hover:text-black"
          >
            <Upload size={16} /> UPLOAD_IMAGE
          </button>
          <button 
            onClick={isCameraActive ? stopCamera : startCamera}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-cyber text-xs transition-all ${
              isCameraActive ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-blue-500/20 text-blue-400 border border-blue-500/50 hover:bg-blue-500 hover:text-black'
            }`}
          >
            {isCameraActive ? <X size={16} /> : <Camera size={16} />}
            {isCameraActive ? 'DEACTIVATE_OPTICS' : 'ACTIVATE_OPTICS'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Mirror / Scanner Section */}
        <div className="cyber-card p-6 rounded-3xl border border-blue-500/20 bg-black/40">
          <h3 className="text-sm font-cyber text-blue-400 mb-4 flex items-center gap-2">
            <RefreshCw size={16} /> SCANNER_FEED
          </h3>
          
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-blue-500/30 bg-black flex items-center justify-center">
            {!isCameraActive && !capturedImage && (
              <div className="text-center text-blue-500/50 font-cyber text-sm flex flex-col items-center gap-2">
                <Camera size={48} className="opacity-50" />
                OPTICS_OFFLINE
              </div>
            )}
            
            {isCameraActive && (
              <>
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 pointer-events-none border-4 border-blue-500/20">
                  <div className="w-full h-[2px] bg-blue-400/50 shadow-[0_0_15px_#00f3ff] absolute top-0 animate-[scan_3s_linear_infinite]"></div>
                  {/* HUD Elements */}
                  <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-blue-400/50"></div>
                  <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-blue-400/50"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-blue-400/50"></div>
                  <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-blue-400/50"></div>
                </div>
                <button 
                  onClick={captureImage}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-400 flex items-center justify-center hover:bg-blue-500 hover:text-black transition-all text-blue-400 backdrop-blur-md"
                >
                  <Camera size={24} />
                </button>
              </>
            )}

            {capturedImage && (
              <div className="relative w-full h-full">
                <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 gap-4 animate-in fade-in">
                  <h4 className="text-blue-400 font-cyber text-sm">DIGITIZE_GEAR</h4>
                  <input 
                    type="text" 
                    placeholder="ITEM_NAME" 
                    value={itemName}
                    onChange={e => setItemName(e.target.value)}
                    className="w-full bg-black/50 border border-blue-500/50 rounded-lg p-3 text-sm font-mono text-blue-100 outline-none focus:border-blue-400"
                  />
                  <select 
                    value={itemType}
                    onChange={e => setItemType(e.target.value as ItemType)}
                    className="w-full bg-black/50 border border-blue-500/50 rounded-lg p-3 text-sm font-mono text-blue-100 outline-none focus:border-blue-400"
                  >
                    <option value="head">Headwear</option>
                    <option value="torso">Torso / Jacket</option>
                    <option value="legs">Legs / Pants</option>
                    <option value="feet">Footwear</option>
                    <option value="accessory">Accessory</option>
                    <option value="bag">Bag / Backpack</option>
                  </select>
                  <div className="flex gap-2 w-full mt-2">
                    <button 
                      onClick={() => setCapturedImage(null)}
                      className="flex-1 py-2 bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg font-cyber text-xs hover:bg-red-500 hover:text-black transition-all"
                    >
                      DISCARD
                    </button>
                    <button 
                      onClick={saveItem}
                      disabled={!itemName.trim()}
                      className="flex-1 py-2 bg-blue-500/20 border border-blue-500/50 text-blue-400 rounded-lg font-cyber text-xs hover:bg-blue-500 hover:text-black transition-all disabled:opacity-50"
                    >
                      SAVE_GEAR
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Digital Wardrobe Section */}
        <div className="cyber-card p-6 rounded-3xl border border-blue-500/20 bg-black/40 flex flex-col">
          <h3 className="text-sm font-cyber text-blue-400 mb-4 flex items-center gap-2">
            <Shirt size={16} /> DIGITAL_WARDROBE
          </h3>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            {character.wardrobe.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono text-xs gap-2 opacity-50">
                <ImageIcon size={32} />
                <p>NO_GEAR_DIGITIZED</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {character.wardrobe.map(item => {
                  const isEquipped = Object.values(character.equipped).includes(item.id);
                  const isEditing = editingId === item.id;
                  return (
                    <div key={item.id} className={`relative group rounded-xl overflow-hidden border ${isEquipped ? 'border-green-500 shadow-[0_0_15px_rgba(0,255,0,0.2)]' : 'border-blue-500/20'} bg-black/50 aspect-square`}>
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-3 pt-8 z-10">
                        {isEditing ? (
                          <input
                            autoFocus
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            onBlur={() => saveRenamedItem(item.id)}
                            onKeyDown={e => e.key === 'Enter' && saveRenamedItem(item.id)}
                            className="w-full bg-black/80 border border-blue-500 text-blue-400 text-[10px] font-cyber p-1 outline-none"
                          />
                        ) : (
                          <>
                            <div className="text-[10px] font-cyber text-blue-400 truncate">{item.name}</div>
                            <div className="text-[8px] font-mono text-slate-400 uppercase">{item.type}</div>
                          </>
                        )}
                      </div>
                      
                      {/* Actions Overlay */}
                      {!isEditing && (
                        <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-sm z-20">
                          <button 
                            onClick={() => equipItem(item)}
                            className={`px-4 py-1.5 rounded font-cyber text-[10px] border ${isEquipped ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-blue-500/20 border-blue-500/50 text-blue-400 hover:bg-blue-500 hover:text-black'} transition-all`}
                          >
                            {isEquipped ? 'EQUIPPED' : 'EQUIP'}
                          </button>
                          <button 
                            onClick={() => { setEditingId(item.id); setEditName(item.name); }}
                            className="px-4 py-1.5 rounded font-cyber text-[10px] border border-yellow-500/50 text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500 hover:text-black transition-all"
                          >
                            RENAME
                          </button>
                          <button 
                            onClick={() => deleteItem(item.id)}
                            className="px-4 py-1.5 rounded font-cyber text-[10px] border border-red-500/50 text-red-400 bg-red-500/10 hover:bg-red-500 hover:text-black transition-all"
                          >
                            DELETE
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MirrorWardrobe;
