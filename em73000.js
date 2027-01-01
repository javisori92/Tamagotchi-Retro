// Generated from CC0 BrickEmuPy EM73000.py; see original source and translator.
const ROM_SIZE=8191;
const RAM_SIZE=(256+128);
const EMPTY_VRAM=Array(RAM_SIZE).fill(0).slice();
const STACK_OFFSET=192;
const INT0_ID=5;
const IRESERVED_ID=4;
const TRGA_ID=3;
const TRGB_ID=2;
const TBI_ID=1;
const INT1_ID=0;
const INT_ENTRYS={[INT0_ID]:2,[IRESERVED_ID]:4,[TRGA_ID]:6,[TRGB_ID]:8,[TBI_ID]:10,[INT1_ID]:12};
const TIMER_DIV=[(1<<10),(1<<14),(1<<18),(1<<22)];
const TIME_BASE_DIV=[0,0,0,0,(1<<10),(1<<11),(1<<12),(1<<13),0,0,0,0,(1<<9),(1<<8),(1<<15),(1<<17)];
const WARMUP_TIME=[(1<<18),(1<<14),(1<<16),8];
const MASK2IL=[32,33,38,39,40,41,46,47,48,49,54,55,56,57,62,63];
const P0_WAKEUP0=1;
const P0_WAKEUP1=2;
const P0_WAKEUP2=4;
const P0_WAKEUP3=8;
const P4_NSOUND=1;
const P8_NINT1=1;
const P8_NWAKEUPA=1;
const P8_TRGB=2;
const P8_NWAKEUPB=2;
const P8_NINT0=4;
const P8_NWAKEUPC=4;
const P8_TRGA=8;
const P8_NWAKEUPD=8;
const P9_RAM_BANK=8;
const P16_SWWT=3;
const P16_SWWTL=1;
const P16_SWWTH=2;
const P16_SE=4;
const P16_WM=8;
const P27_LDC=12;
const P27_LDCL=4;
const P27_LDCH=8;
const P27_LCD_EN=12;
const P28_IPSA=3;
const P28_IPSAL=1;
const P28_IPSAH=2;
const P28_TMSA=12;
const P28_TMSAL=4;
const P28_TMSAH=8;
const P29_IPSB=3;
const P29_IPSBL=1;
const P29_IPSBH=2;
const P29_TMSB=12;
const P29_TMSBL=4;
const P29_TMSBH=8;
const P30_SMODE=3;
const P30_SMODEL=1;
const P30_SMODEH=2;
const P30_BFREQ=12;
const P30_BFREQL=4;
const P30_BFREQH=8;
class EM73000 {
  constructor(mask,clock,interconnect){
    this._ROM=new ROM(mask["rom_path"]);
    this._sound=new EM73000sound(clock,interconnect);
    this._interconnect=interconnect;
    this._interconnect.register_pin_device(this);
    this._pullup={...{["P0"]:0,["P7"]:0,["P8"]:15},...mask["port_pullup"]};
    this._wakeup={...{["P0"]:0,["P8"]:0},...mask["port_wakeup"]};
    this._reset();
    this._instr_counter=0;
    this._io_tbl={[0]:[EM73000.prototype._get_io_P0,EM73000.prototype._set_io_dummy],[4]:[EM73000.prototype._get_io_P4,EM73000.prototype._set_io_P4],[5]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P5],[6]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P6],[7]:[EM73000.prototype._get_io_P7,EM73000.prototype._set_io_dummy],[8]:[EM73000.prototype._get_io_P8,EM73000.prototype._set_io_P8],[9]:[EM73000.prototype._get_io_P9,EM73000.prototype._set_io_P9],[16]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P16],[23]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P23],[24]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P24],[25]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P25],[27]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P27],[28]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P28],[29]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P29],[30]:[EM73000.prototype._get_io_dummy,EM73000.prototype._set_io_P30]};
    this._execute=[...Array(64).fill(EM73000.prototype._sbr_a),...Array(8).fill(EM73000.prototype._lcall_a),EM73000.prototype._std_k_y,EM73000.prototype._add_k_y,EM73000.prototype._out_k_p,EM73000.prototype._cmp_k_y,EM73000.prototype._exhl_x,EM73000.prototype._rti,EM73000.prototype._ldhl_x,EM73000.prototype._ret,EM73000.prototype._rlca,EM73000.prototype._rrca,EM73000.prototype._ttcfs,EM73000.prototype._tfcfc,EM73000.prototype._dummy,EM73000.prototype._slbr1_a,EM73000.prototype._nop,EM73000.prototype._slbr0_a,EM73000.prototype._exam,EM73000.prototype._stam,EM73000.prototype._ldam,EM73000.prototype._tzs,EM73000.prototype._deca,EM73000.prototype._decm,EM73000.prototype._inca,EM73000.prototype._incm,EM73000.prototype._clpl,EM73000.prototype._tfpl,EM73000.prototype._sepl,EM73000.prototype._cil,EM73000.prototype._exal,EM73000.prototype._ldax,EM73000.prototype._exah,EM73000.prototype._ldaxi,EM73000.prototype._exa_x,EM73000.prototype._sta_x,EM73000.prototype._lda_x,EM73000.prototype._cmpa_x,EM73000.prototype._bit_y_b,EM73000.prototype._bit_p_b,EM73000.prototype._math_k,EM73000.prototype._io_p,EM73000.prototype._adcam,EM73000.prototype._addam,EM73000.prototype._sbcam,EM73000.prototype._cmpam,EM73000.prototype._tla,EM73000.prototype._exae,EM73000.prototype._tha,EM73000.prototype._dummy,EM73000.prototype._oram,EM73000.prototype._xoram,EM73000.prototype._dummy,EM73000.prototype._andam,EM73000.prototype._decl,EM73000.prototype._stamd,EM73000.prototype._incl,EM73000.prototype._stami,...Array(16).fill(EM73000.prototype._ldl_k),...Array(16).fill(EM73000.prototype._ldh_k),...Array(16).fill(EM73000.prototype._stdmi_k),...Array(16).fill(EM73000.prototype._cmpia_k),...Array(16).fill(EM73000.prototype._lbr_a),...Array(16).fill(EM73000.prototype._ldia_k),...Array(16).fill(EM73000.prototype._scall_a),...Array(4).fill(EM73000.prototype._clm_b),...Array(4).fill(EM73000.prototype._sem_b),...Array(4).fill(EM73000.prototype._tfa_b),...Array(4).fill(EM73000.prototype._tfm_b)];
    this._execute_cil=[EM73000.prototype._dummy,EM73000.prototype._eicil_r,EM73000.prototype._dicil_r,EM73000.prototype._cil_r];
    this._execute_bit_y_b=[EM73000.prototype._tf_y_b,EM73000.prototype._set_y_b,EM73000.prototype._tt_y_b,EM73000.prototype._clr_y_b];
    this._execute_bit_p_b=[EM73000.prototype._tfp_p_b,EM73000.prototype._sep_p_b,EM73000.prototype._ttp_p_b,EM73000.prototype._clp_p_b];
    this._execute_math_k=[EM73000.prototype._dummy,EM73000.prototype._addl_k,EM73000.prototype._dummy,EM73000.prototype._cmpl_k,EM73000.prototype._ora_k,EM73000.prototype._adda_k,EM73000.prototype._anda_k,EM73000.prototype._suba_k,EM73000.prototype._dummy,EM73000.prototype._addh_k,EM73000.prototype._dummy,EM73000.prototype._cmph_k,EM73000.prototype._orm_k,EM73000.prototype._addm_k,EM73000.prototype._andm_k,EM73000.prototype._subm_k];
    this._execute_io_p=[EM73000.prototype._outa_p,EM73000.prototype._ina_p,EM73000.prototype._outm_p,EM73000.prototype._inm_p];
  }
  _reset(){
    this._ACC=0;
    this._PC=0;
    this._SP=12;
    this._DP=0;
    this._HL=0;
    this._EI=0;
    this._CF=0;
    this._ZF=0;
    this._SF=1;
    this._TIMERA=0;
    this._TIMERB=0;
    this._IL=0;
    this._IMASK=0;
    this._RAM=Array(RAM_SIZE).fill(0);
    this._P0=this._pullup["P0"];
    this._P4=15;
    this._P5=0;
    this._P6=0;
    this._P7=this._pullup["P7"];
    this._P8=this._pullup["P8"];
    this._P9=0;
    this._P16=0;
    this._P23=15;
    this._P24=15;
    this._P25=0;
    this._P27=0;
    this._P28=0;
    this._P29=0;
    this._P30=0;
    this._timerA_counter=0;
    this._timerB_counter=0;
    this._time_base_counter=0;
    this._ram_bank=0;
    this._rti_stack=false;
  }
  reset(){
    this._reset();
  }
  _set_io_dummy(value){
  }
  _get_io_dummy(){
    return 0;
  }
  _get_io_P0(){
    return this._P0;
  }
  _set_io_P0(value){
  }
  _get_io_P4(){
    return this._P4;
  }
  _set_io_P5(value){
    this._P5=value;
  }
  _set_io_P6(value){
    this._P6=value;
  }
  _set_io_P4(value){
    this._P4=value;
  }
  _get_io_P7(){
    return this._P7;
  }
  _get_io_P8(){
    return this._P8;
  }
  _set_io_P8(value){
  }
  _set_io_P9(value){
    this._ram_bank=(256*((value&P9_RAM_BANK)>0));
    this._P9=value;
  }
  _get_io_P9(){
    return this._P9;
  }
  _set_io_P16(value){
    this._P16=value;
    if((value&P16_SE)){
      this._time_base_counter=TIME_BASE_DIV[this._P25];
      this._P27=0;
    }
  }
  _set_io_P23(value){
    this._sound.set_freq_div((((this._P24<<4)|value)+1));
    this._P23=value;
  }
  _set_io_P24(value){
    this._sound.set_freq_div((((value<<4)|this._P23)+1));
    this._P24=value;
  }
  _set_io_P25(value){
    this._time_base_counter=TIME_BASE_DIV[value];
    this._P25=value;
  }
  _set_io_P27(value){
    this._P27=value;
  }
  _set_io_P28(value){
    this._P28=value;
    this._timerA_counter=TIMER_DIV[(value&P28_IPSA)];
  }
  _set_io_P29(value){
    this._P29=value;
    this._timerB_counter=TIMER_DIV[(value&P29_IPSB)];
  }
  _set_io_P30(value){
    this._sound.set_basic_freq_div((1<<((value&P30_BFREQ)>>2)));
    this._sound.set_mode((value&P30_SMODE));
    this._P30=value;
  }
  examine(){
    return {["ACC"]:this._ACC,["HL"]:this._HL,["PC"]:(this._PC&8191),["SP"]:this._SP,["DP"]:this._DP,["IL"]:this._IL,["IMASK"]:this._IMASK,["TIMERA"]:this._TIMERA,["TIMERB"]:this._TIMERB,["CF"]:this._CF,["ZF"]:this._ZF,["SF"]:this._SF,["EI"]:this._EI,["RAM0"]:this._RAM.slice(0,256),["RAM1"]:this._RAM.slice(256,384),["IO"]:[this._P0,this._P4,this._P5,this._P6,this._P7,this._P8,this._P9,this._P16,this._P23,this._P24,this._P25,this._P27,this._P28,this._P29,this._P30]};
  }
  edit_state(state){
    var i,value;
    if(("CF" in state)){
      this._CF=state["CF"];
    }
    if(("ZF" in state)){
      this._ZF=state["ZF"];
    }
    if(("SF" in state)){
      this._SF=state["SF"];
    }
    if(("EI" in state)){
      this._EI=state["EI"];
    }
    if(("PC" in state)){
      this._PC=(state["PC"]&8191);
    }
    if(("DP" in state)){
      this._DP=(state["DP"]&4095);
    }
    if(("SP" in state)){
      this._SP=(state["SP"]&15);
    }
    if(("IL" in state)){
      this._IL=(state["IL"]&63);
    }
    if(("IMASK" in state)){
      this._IMASK=(state["IMASK"]&15);
    }
    if(("ACC" in state)){
      this._ACC=(state["ACC"]&15);
    }
    if(("HL" in state)){
      this._HL=(state["HL"]&255);
    }
    if(("TIMERA" in state)){
      this._TIMERA=(state["TIMERA"]&4095);
    }
    if(("TIMERB" in state)){
      this._TIMERB=(state["TIMERB"]&4095);
    }
    if(("RAM0" in state)){
      for([i,value] of Object.entries(state["RAM0"])){
        this._RAM[i]=(value&15);
      }
    }
    if(("RAM1" in state)){
      for([i,value] of Object.entries(state["RAM1"])){
        this._RAM[(256+i)]=(value&15);
      }
    }
    if(("IO" in state)){
      for([i,value] of Object.entries(state["IO"])){
        if((i in this._io_tbl)){
          Object.values(this._io_tbl)[i][1].call(this,(value&15));
        }
      }
    }
    if(("MEMORY" in state)){
      this._ROM.write_word(state["MEMORY"][0],state["MEMORY"][1]);
    }
  }
  pin_handler(port,mask,level){
    if((level>=0)){
      this._pin_set(port,mask,level);
    }else{
      this._pin_release(port,mask);
    }
  }
  _pin_set(port,pin,level){
    var pin_mask,prev_P0,prev_P8;
    pin_mask=(1<<pin);
    if((port=="P0")){
      prev_P0=this._P0;
      this._P0=(((~pin_mask)&this._P0)|(level<<pin));
      if((((this._wakeup[port]&prev_P0)&pin_mask)&&(!(this._P0&pin_mask)))){
        this._P16&=(~P16_SE);
      }
    }else{
      if((port=="P7")){
        this._P7=(((~pin_mask)&this._P7)|(level<<pin));
      }else{
        if((port=="P8")){
          prev_P8=this._P8;
          this._P8=(((~pin_mask)&this._P8)|(level<<pin));
          if((((this._wakeup[port]&prev_P8)&pin_mask)&&(!(this._P8&pin_mask)))){
            this._P16&=(~P16_SE);
          }
          if(((prev_P8&pin_mask)&&(!(this._P8&pin_mask)))){
            this._IL|=(((pin==0)<<INT1_ID)|((pin==2)<<INT0_ID));
          }
        }
      }
    }
  }
  _pin_release(port,pin){
    var pin_mask,prev_P0,prev_P8;
    pin_mask=(1<<pin);
    if((port=="P0")){
      prev_P0=this._P0;
      this._P0=((this._P0&(~pin_mask))|(this._pullup[port]&pin_mask));
      if((((this._wakeup[port]&prev_P0)&pin_mask)&&(!(this._P0&pin_mask)))){
        this._P16&=(~P16_SE);
      }
    }else{
      if((port=="P7")){
        this._P7=((this._P7&(~pin_mask))|(this._pullup[port]&pin_mask));
      }else{
        if((port=="P8")){
          prev_P8=this._P8;
          this._P8=((this._P8&(~pin_mask))|(this._pullup[port]&pin_mask));
          if((((this._wakeup[port]&prev_P8)&pin_mask)&&(!(this._P8&pin_mask)))){
            this._P16&=(~P16_SE);
          }
          if(((prev_P8&pin_mask)&&(!(this._P8&pin_mask)))){
            this._IL|=(((pin==0)<<INT1_ID)|((pin==2)<<INT0_ID));
          }
        }else{
          if((port=="RES")){
            this._reset();
          }
        }
      }
    }
  }
  pc(){
    return (this._PC&8191);
  }
  get_VRAM(){
    if(((this._P27&P27_LDC)==P27_LCD_EN)){
      return this._RAM.slice();
    }else{
      return EMPTY_VRAM;
    }
  }
  get_ROM(){
    return this._ROM;
  }
  istr_counter(){
    return this._instr_counter;
  }
  _process_timer(exec_cycles){
    if(((this._P28&P28_TMSA)==8)){
      this._timerA_counter-=exec_cycles;
      if((this._timerA_counter<=0)){
        this._timerA_counter+=TIMER_DIV[(this._P28&P28_IPSA)];
        this._TIMERA=((this._TIMERA+1)&4095);
        if((this._TIMERA==0)){
          this._IL|=(1<<TRGA_ID);
        }
      }
    }
    if(((this._P29&P29_TMSB)==8)){
      this._timerB_counter-=exec_cycles;
      if((this._timerB_counter<=0)){
        this._timerB_counter+=TIMER_DIV[(this._P29&P29_IPSB)];
        this._TIMERB=((this._TIMERB+1)&4095);
        if((this._TIMERB==0)){
          this._IL|=(1<<TRGB_ID);
        }
      }
    }
    if((TIME_BASE_DIV[this._P25]>0)){
      this._time_base_counter-=exec_cycles;
      if((this._time_base_counter<=0)){
        this._time_base_counter+=TIME_BASE_DIV[this._P25];
        this._IL|=(1<<TBI_ID);
      }
    }
  }
  _interrupt(){
    var id,pc,sp;
    for(id=0;id<6;id++){
      if(((this._IL&(32>>id))&MASK2IL[this._IMASK])){
        pc=this._PC;
        sp=(STACK_OFFSET+(this._SP<<2));
        this._RAM[sp]=(((((this._CF&1)<<3)|((this._ZF&1)<<2))|((this._SF&1)<<1))|((pc>>12)&1));
        this._RAM[(sp+1)]=((pc>>8)&15);
        this._RAM[(sp+2)]=((pc>>4)&15);
        this._RAM[(sp+3)]=(pc&15);
        this._SP=((this._SP-1)&15);
        this._PC=INT_ENTRYS[(5-id)];
        this._SF=1;
        this._EI=0;
        this._IL&=(~(32>>id));
        this._rti_stack=true;
        return;
      }
    }
  }
  clock(){
    var exec_cycles,opcode;
    if((!(this._P16&P16_SE))){
      if(this._EI){
        this._interrupt();
      }
      opcode=this._ROM.get_byte(this._PC);
      exec_cycles=this._execute[opcode].call(this,opcode);
      this._instr_counter+=1;
      this._process_timer(exec_cycles);
      return exec_cycles;
    }
    return WARMUP_TIME[(this._P16&P16_SWWT)];
  }
  _write_ram(i,value){
    i&=255;
    if((i<244)){
      if(((this._ram_bank+i)<RAM_SIZE)){
        this._RAM[(this._ram_bank+i)]=value;
      }
    }else{
      if((i==244)){
        this._TIMERA=((this._TIMERA&4080)|value);
      }else{
        if((i==245)){
          this._TIMERA=((this._TIMERA&3855)|(value<<4));
        }else{
          if((i==246)){
            this._TIMERA=((this._TIMERA&255)|(value<<8));
          }else{
            if((i==248)){
              this._TIMERB=((this._TIMERB&4080)|value);
            }else{
              if((i==249)){
                this._TIMERB=((this._TIMERB&3855)|(value<<4));
              }else{
                if((i==250)){
                  this._TIMERB=((this._TIMERB&255)|(value<<8));
                }else{
                  if((i==252)){
                    this._DP=((this._DP&4080)|value);
                  }else{
                    if((i==253)){
                      this._DP=((this._DP&3855)|(value<<4));
                    }else{
                      if((i==254)){
                        this._DP=((this._DP&255)|(value<<8));
                      }else{
                        if((i==255)){
                          this._SP=value;
                        }else{
                          if(((this._ram_bank+i)<RAM_SIZE)){
                            this._RAM[(this._ram_bank+i)]=value;
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  _read_ram(i){
    i&=255;
    if((i>=244)){
      if((i==244)){
        return (this._TIMERA&15);
      }else{
        if((i==245)){
          return ((this._TIMERA>>4)&15);
        }else{
          if((i==246)){
            return ((this._TIMERA>>8)&15);
          }else{
            if((i==248)){
              return (this._TIMERB&15);
            }else{
              if((i==249)){
                return ((this._TIMERB>>4)&15);
              }else{
                if((i==250)){
                  return ((this._TIMERB>>8)&15);
                }else{
                  if((i==252)){
                    return (this._DP&15);
                  }else{
                    if((i==253)){
                      return ((this._DP>>4)&15);
                    }else{
                      if((i==254)){
                        return ((this._DP>>8)&15);
                      }else{
                        if((i==255)){
                          return this._SP;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    if(((this._ram_bank+i)<RAM_SIZE)){
      return this._RAM[(this._ram_bank+i)];
    }
    return 0;
  }
  _sbr_a(opcode){
    this._PC=((this._PC+1)&8191);
    if(this._SF){
      this._PC=((this._PC&8128)|(opcode&63));
    }
    this._SF=1;
    return 8;
  }
  _lcall_a(opcode){
    var pc,sp;
    pc=(this._PC+2);
    sp=(STACK_OFFSET+(this._SP<<2));
    this._RAM[sp]=((pc>>12)&1);
    this._RAM[(sp+1)]=((pc>>8)&15);
    this._RAM[(sp+2)]=((pc>>4)&15);
    this._RAM[(sp+3)]=(pc&15);
    this._PC=(((opcode&7)<<8)|this._ROM.get_byte(((this._PC+1)&8191)));
    this._SP=((this._SP-1)&15);
    return 16;
  }
  _std_k_y(opcode){
    var k,ky,y;
    ky=this._ROM.get_byte(((this._PC+1)&8191));
    k=((ky>>4)&15);
    y=(ky&15);
    this._RAM[y]=k;
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _add_k_y(opcode){
    var k,ky,y;
    ky=this._ROM.get_byte(((this._PC+1)&8191));
    k=((ky>>4)&15);
    y=(ky&15);
    this._RAM[y]=((this._RAM[y]+k)&15);
    this._ZF=(this._RAM[y]==0);
    this._SF=(this._RAM[y]>=k);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _out_k_p(opcode){
    var k,kp,p;
    kp=this._ROM.get_byte(((this._PC+1)&8191));
    k=((kp>>4)&15);
    p=(kp&15);
    this._io_tbl[p][1].call(this,k);
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _cmp_k_y(opcode){
    var k,ky,y;
    ky=this._ROM.get_byte(((this._PC+1)&8191));
    k=((ky>>4)&15);
    y=(ky&15);
    this._CF=(k>=this._RAM[y]);
    this._ZF=(k==this._RAM[y]);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _exhl_x(opcode){
    var hl_tmp,x;
    x=(this._ROM.get_byte(((this._PC+1)&8191))&255);
    hl_tmp=this._HL;
    this._HL=((this._read_ram((x+1))<<4)|this._read_ram(x));
    this._write_ram(x,(hl_tmp&15));
    this._write_ram((x+1),((hl_tmp>>4)&15));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _rti(opcode){
    var sp;
    this._SP=((this._SP+1)&15);
    sp=(STACK_OFFSET+(this._SP<<2));
    this._PC=(((((this._RAM[sp]&1)<<12)|(this._RAM[(sp+1)]<<8))|(this._RAM[(sp+2)]<<4))|this._RAM[(sp+3)]);
    if(this._rti_stack){
      this._rti_stack=false;
      this._CF=((this._RAM[sp]&8)>0);
      this._ZF=((this._RAM[sp]&4)>0);
      this._SF=((this._RAM[sp]&2)>0);
    }
    this._EI=1;
    return 16;
  }
  _ldhl_x(opcode){
    var x;
    x=(this._ROM.get_byte(((this._PC+1)&8191))&255);
    this._HL=((this._read_ram((x+1))<<4)|this._read_ram(x));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _ret(opcode){
    var sp;
    this._SP=((this._SP+1)&15);
    sp=(STACK_OFFSET+(this._SP<<2));
    this._PC=(((((this._RAM[sp]&1)<<12)|(this._RAM[(sp+1)]<<8))|(this._RAM[(sp+2)]<<4))|this._RAM[(sp+3)]);
    return 16;
  }
  _rlca(opcode){
    var cf;
    cf=((this._ACC&8)>0);
    this._ACC=(((this._ACC<<1)&14)|(this._CF&1));
    this._CF=cf;
    this._ZF=(this._ACC==0);
    this._SF=(1-cf);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _rrca(opcode){
    var cf;
    cf=((this._ACC&1)>0);
    this._ACC=(((this._ACC>>1)&7)|((this._CF<<3)&8));
    this._CF=cf;
    this._ZF=(this._ACC==0);
    this._SF=(1-cf);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _ttcfs(opcode){
    this._SF=this._CF;
    this._CF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tfcfc(opcode){
    this._SF=(1-this._CF);
    this._CF=0;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _slbr1_a(opcode){
    this._PC=((this._PC+3)&8191);
    if(this._SF){
      this._PC=(4096|(this._ROM.get_word(((this._PC-2)&8191))&4095));
    }
    this._SF=1;
    return 24;
  }
  _slbr0_a(opcode){
    this._PC=((this._PC+3)&8191);
    if(this._SF){
      this._PC=(this._ROM.get_word(((this._PC-2)&8191))&4095);
    }
    this._SF=1;
    return 24;
  }
  _nop(opcode){
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _exam(opcode){
    var acc_tmp;
    acc_tmp=this._ACC;
    this._ACC=this._read_ram(this._HL);
    this._write_ram(this._HL,acc_tmp);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _stam(opcode){
    this._write_ram(this._HL,this._ACC);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _ldam(opcode){
    this._ACC=this._read_ram(this._HL);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tzs(opcode){
    this._SF=this._ZF;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _deca(opcode){
    this._ACC=((this._ACC-1)&15);
    this._ZF=(this._ACC==0);
    this._SF=(this._ACC!=15);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _decm(opcode){
    var value;
    value=((this._read_ram(this._HL)-1)&15);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(value!=15);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _inca(opcode){
    this._ACC=((this._ACC+1)&15);
    this._ZF=(this._ACC==0);
    this._SF=(this._ACC!=0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _incm(opcode){
    var value;
    value=((this._read_ram(this._HL)+1)&15);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(value!=0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _clpl(opcode){
    var bit,new_value,port;
    bit=(this._HL&3);
    port=(((this._HL&12)>>2)+4);
    new_value=(this._io_tbl[port][0].call(this)&(~(1<<bit)));
    this._io_tbl[port][1].call(this,new_value);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _tfpl(opcode){
    var bit,port;
    bit=(this._HL&3);
    port=(((this._HL&12)>>2)+4);
    this._SF=((this._io_tbl[port][0].call(this)&(1<<bit))==0);
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _sepl(opcode){
    var bit,new_value,port;
    bit=(this._HL&3);
    port=(((this._HL&12)>>2)+4);
    new_value=(this._io_tbl[port][0].call(this)|(1<<bit));
    this._io_tbl[port][1].call(this,new_value);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _cil(opcode){
    var id;
    id=((this._ROM.get_byte(((this._PC+1)&8191))>>6)&3);
    return this._execute_cil[id].call(this,opcode);
  }
  _cil_r(opcode){
    var r;
    r=(this._ROM.get_byte(((this._PC+1)&8191))&63);
    this._IL&=r;
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _dicil_r(opcode){
    var r;
    r=(this._ROM.get_byte(((this._PC+1)&8191))&63);
    this._IL&=r;
    this._EI=0;
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _eicil_r(opcode){
    var r;
    r=(this._ROM.get_byte(((this._PC+1)&8191))&63);
    this._IL&=r;
    this._EI=1;
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _exal(opcode){
    var acc_tmp;
    acc_tmp=this._ACC;
    this._ACC=(this._HL&15);
    this._HL=((this._HL&240)|acc_tmp);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _ldax(opcode){
    this._ACC=(this._ROM.get_byte((4096|this._DP))&15);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _exah(opcode){
    var acc_tmp;
    acc_tmp=this._ACC;
    this._ACC=((this._HL>>4)&15);
    this._HL=((this._HL&15)|(acc_tmp<<4));
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _ldaxi(opcode){
    this._ACC=((this._ROM.get_byte((4096|this._DP))>>4)&15);
    this._DP=((this._DP+1)&4095);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 16;
  }
  _exa_x(opcode){
    var acc_tmp,x;
    x=this._ROM.get_byte(((this._PC+1)&8191));
    acc_tmp=this._ACC;
    this._ACC=this._read_ram(x);
    this._write_ram(x,acc_tmp);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _sta_x(opcode){
    this._write_ram(this._ROM.get_byte(((this._PC+1)&8191)),this._ACC);
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _lda_x(opcode){
    this._ACC=this._read_ram(this._ROM.get_byte(((this._PC+1)&8191)));
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _cmpa_x(opcode){
    var value;
    value=this._read_ram(this._ROM.get_byte(((this._PC+1)&8191)));
    this._CF=(value>=this._ACC);
    this._ZF=(value==this._ACC);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _bit_y_b(opcode){
    var id;
    id=((this._ROM.get_byte(((this._PC+1)&8191))>>6)&3);
    return this._execute_bit_y_b[id].call(this,opcode);
  }
  _tf_y_b(opcode){
    var b,by,y;
    by=this._ROM.get_byte(((this._PC+1)&8191));
    b=((by>>4)&3);
    y=(by&15);
    this._SF=((this._RAM[y]&(1<<b))==0);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _set_y_b(opcode){
    var b,by,y;
    by=this._ROM.get_byte(((this._PC+1)&8191));
    b=((by>>4)&3);
    y=(by&15);
    this._RAM[y]=(this._RAM[y]|(1<<b));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _tt_y_b(opcode){
    var b,by,y;
    by=this._ROM.get_byte(((this._PC+1)&8191));
    b=((by>>4)&3);
    y=(by&15);
    this._SF=((this._RAM[y]&(1<<b))>0);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _clr_y_b(opcode){
    var b,by,y;
    by=this._ROM.get_byte(((this._PC+1)&8191));
    b=((by>>4)&3);
    y=(by&15);
    this._RAM[y]=(this._RAM[y]&(~(1<<b)));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _bit_p_b(opcode){
    var id;
    id=((this._ROM.get_byte(((this._PC+1)&8191))>>6)&3);
    return this._execute_bit_p_b[id].call(this,opcode);
  }
  _tfp_p_b(opcode){
    var b,bp,p;
    bp=this._ROM.get_byte(((this._PC+1)&8191));
    b=((bp>>4)&3);
    p=(bp&15);
    this._SF=((this._io_tbl[p][0].call(this)&(1<<b))==0);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _sep_p_b(opcode){
    var b,bp,p;
    bp=this._ROM.get_byte(((this._PC+1)&8191));
    b=((bp>>4)&3);
    p=(bp&15);
    this._io_tbl[p][1].call(this,(this._io_tbl[p][0].call(this)|(1<<b)));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _ttp_p_b(opcode){
    var b,bp,p;
    bp=this._ROM.get_byte(((this._PC+1)&8191));
    b=((bp>>4)&3);
    p=(bp&15);
    this._SF=((this._io_tbl[p][0].call(this)&(1<<b))>0);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _clp_p_b(opcode){
    var b,bp,p;
    bp=this._ROM.get_byte(((this._PC+1)&8191));
    b=((bp>>4)&3);
    p=(bp&15);
    this._io_tbl[p][1].call(this,(this._io_tbl[p][0].call(this)&(~(1<<b))));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _math_k(opcode){
    var id;
    id=((this._ROM.get_byte(((this._PC+1)&8191))>>4)&15);
    return this._execute_math_k[id].call(this,opcode);
  }
  _addl_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._HL=((this._HL&240)|((this._HL+k)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)>=k);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _cmpl_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ZF=(k==(this._HL&15));
    this._SF=(k>=(this._HL&15));
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _ora_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ACC|=k;
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _adda_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ACC=((this._ACC+k)&15);
    this._ZF=(this._ACC==0);
    this._SF=(this._ACC>=k);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _anda_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ACC&=k;
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _suba_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ACC=((k-this._ACC)&15);
    this._ZF=(this._ACC==0);
    this._SF=(k>=this._ACC);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _addh_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._HL=((this._HL+(k<<4))&255);
    this._ZF=((this._HL>>4)==0);
    this._SF=((this._HL>>4)>=k);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _cmph_k(opcode){
    var k;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ZF=((this._HL>>4)==k);
    this._SF=(k>=(this._HL>>4));
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _orm_k(opcode){
    var k,value;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    value=(this._read_ram(this._HL)|k);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _addm_k(opcode){
    var k,value;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    value=((this._read_ram(this._HL)+k)&15);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(value>=k);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _andm_k(opcode){
    var k,value;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    value=(this._read_ram(this._HL)&k);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _subm_k(opcode){
    var k,value;
    k=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    value=((k-this._read_ram(this._HL))&15);
    this._write_ram(this._HL,value);
    this._ZF=(value==0);
    this._SF=(k>=value);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _io_p(opcode){
    var id;
    id=((this._ROM.get_byte(((this._PC+1)&8191))>>6)&3);
    return this._execute_io_p[id].call(this,opcode);
  }
  _ina_p(opcode){
    var p;
    p=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._ACC=this._io_tbl[p][0].call(this);
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _inm_p(opcode){
    var p;
    p=(this._ROM.get_byte(((this._PC+1)&8191))&15);
    this._write_ram(this._HL,this._io_tbl[p][0].call(this));
    this._SF=(this._read_ram(this._HL)!=0);
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _outa_p(opcode){
    var p;
    p=(this._ROM.get_byte(((this._PC+1)&8191))&31);
    this._io_tbl[p][1].call(this,this._ACC);
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _outm_p(opcode){
    var p;
    p=(this._ROM.get_byte((this._PC+1))&31);
    this._io_tbl[p][1].call(this,this._read_ram(this._HL));
    this._SF=1;
    this._PC=((this._PC+2)&8191);
    return 16;
  }
  _adcam(opcode){
    var value;
    value=this._read_ram(this._HL);
    this._ACC=(((this._ACC+value)+this._CF)&15);
    this._CF=(this._ACC<(value+this._CF));
    this._ZF=(this._ACC==0);
    this._SF=(1-this._CF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _addam(opcode){
    var value;
    value=this._read_ram(this._HL);
    this._ACC=((this._ACC+value)&15);
    this._ZF=(this._ACC==0);
    this._SF=(this._ACC>=value);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _sbcam(opcode){
    var value;
    value=this._read_ram(this._HL);
    this._ACC=(((value-this._ACC)-(this._CF==0))&15);
    this._CF=(value>=(this._ACC+(this._CF==0)));
    this._ZF=(this._ACC==0);
    this._SF=this._CF;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _cmpam(opcode){
    var value;
    value=this._read_ram(this._HL);
    this._CF=(value>=this._ACC);
    this._ZF=(value==this._ACC);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tla(opcode){
    this._ACC=(this._HL&15);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _exae(opcode){
    var acc_tmp;
    acc_tmp=this._ACC;
    this._ACC=this._IMASK;
    this._IMASK=acc_tmp;
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tha(opcode){
    this._ACC=(this._HL>>4);
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _oram(opcode){
    this._ACC|=this._read_ram(this._HL);
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _xoram(opcode){
    this._ACC^=this._read_ram(this._HL);
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _andam(opcode){
    this._ACC&=this._read_ram(this._HL);
    this._ZF=(this._ACC==0);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _decl(opcode){
    this._HL=((this._HL&240)|((this._HL-1)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)!=15);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _stamd(opcode){
    this._write_ram(this._HL,this._ACC);
    this._HL=((this._HL&240)|((this._HL-1)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)!=15);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _incl(opcode){
    this._HL=((this._HL&240)|((this._HL+1)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)!=0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _stami(opcode){
    this._write_ram(this._HL,this._ACC);
    this._HL=((this._HL&240)|((this._HL+1)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)!=0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _ldl_k(opcode){
    var k;
    k=(opcode&15);
    this._HL=((this._HL&240)|k);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _ldh_k(opcode){
    var k;
    k=(opcode&15);
    this._HL=((this._HL&15)|(k<<4));
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _stdmi_k(opcode){
    var k;
    k=(opcode&15);
    this._write_ram(this._HL,k);
    this._HL=((this._HL&240)|((this._HL+1)&15));
    this._ZF=((this._HL&15)==0);
    this._SF=((this._HL&15)!=0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _cmpia_k(opcode){
    var k;
    k=(opcode&15);
    this._CF=(k>=this._ACC);
    this._ZF=(k==this._ACC);
    this._SF=(1-this._ZF);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _lbr_a(opcode){
    var a;
    this._PC=((this._PC+2)&8191);
    if(this._SF){
      a=(((opcode<<8)|this._ROM.get_byte(((this._PC-1)&8191)))&4095);
      this._PC=((this._PC&4096)|a);
    }
    this._SF=1;
    return 16;
  }
  _ldia_k(opcode){
    var k;
    k=(opcode&15);
    this._ACC=k;
    this._ZF=(this._ACC==0);
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _scall_a(opcode){
    var n,pc,sp;
    pc=(this._PC+1);
    sp=(STACK_OFFSET+(this._SP<<2));
    this._RAM[sp]=((pc>>12)&1);
    this._RAM[(sp+1)]=((pc>>8)&15);
    this._RAM[(sp+2)]=((pc>>4)&15);
    this._RAM[(sp+3)]=(pc&15);
    this._SP=((this._SP-1)&15);
    n=(opcode&15);
    this._PC=(((n*8)+6)+(128*(n==0)));
    return 16;
  }
  _clm_b(opcode){
    var b;
    b=(opcode&3);
    this._write_ram(this._HL,(this._read_ram(this._HL)&(~(1<<b))));
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _sem_b(opcode){
    var b;
    b=(opcode&3);
    this._write_ram(this._HL,(this._read_ram(this._HL)|(1<<b)));
    this._SF=1;
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tfa_b(opcode){
    var b;
    b=(opcode&3);
    this._SF=((this._ACC&(1<<b))==0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _tfm_b(opcode){
    var b;
    b=(opcode&3);
    this._SF=((this._read_ram(this._HL)&(1<<b))==0);
    this._PC=((this._PC+1)&8191);
    return 8;
  }
  _dummy(opcode){
    this._PC=((this._PC+1)&8191);
    return 8;
  }
}
