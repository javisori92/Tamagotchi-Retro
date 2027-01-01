/* Adapted HAL for the CC0 BrickEmuPy EM73000 interpreter. */
class ROM {
 constructor(bytes){this._ROM=new Uint8Array(bytes);this._rom_size=this._ROM.length}
 get_byte(a){return this._ROM[((a%this._rom_size)+this._rom_size)%this._rom_size]}
 get_word(a){return (this.get_byte(a)<<8)|this.get_byte(a+1)}
 write_word(a,v){if(a>=0&&a<this._rom_size-1){this._ROM[a]=(v>>8)&255;this._ROM[a+1]=v&255}}
}
class EM73000sound{
 constructor(clock,interconnect){this._interconnect=interconnect;this._basic_freq_div=0;this._freq_div=0;this._mode=0}
 update(){this._interconnect.emit_audio(0,this._mode!==0&&this._freq_div>1&&this._basic_freq_div>0?[240000/this._basic_freq_div/this._freq_div/2,this._mode!==1,5,0]:null)}
 set_basic_freq_div(v){this._basic_freq_div=v}
 set_freq_div(v){this._freq_div=v;this.update()}
 set_mode(v){this._mode=v;this.update()}
}
