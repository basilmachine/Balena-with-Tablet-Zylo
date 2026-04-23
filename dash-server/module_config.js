const modules = {
  main_script_interaction: {
    label: "Main Script Interaction",
    ws_url: "",
    ping_url: "http://localhost:3001/",
    ws_msg: "",
    fns: [
      {
        label: "All Tube Priming",
        url: "http://localhost:3001/all_tube_priming",
      },
      {
        label: "All Tube Cleaning",
        url: "http://localhost:3001/all_tube_cleaning",
      },
      {
        label: "Blender Clean",
        url: "http://localhost:3001/blender_clean",
      },
      {
        label: "Homing",
        url: "http://localhost:3001/homing",
      },
      {
        label: "Water Start",
        url: "http://localhost:3001/liquids?liqNum=1&liqAction=start",
      },
      {
        label: "Water Stop",
        url: "http://localhost:3001/liquids?liqNum=1&liqAction=stop",
      },
      {
        label: "Milk Start",
        url: "http://localhost:3001/liquids?liqNum=4&liqAction=start",
      },
      {
        label: "Milk Stop",
        url: "http://localhost:3001/liquids?liqNum=4&liqAction=stop",
      },
      {
        label: "Section1 Recipe",
        url: "http://localhost:3001/recipe_to_local_s1?recipe=Name&BlendingPattern=High&L1=0&L4=0",
      },
      {
        label: "Section2 Recipe",
        url: "http://localhost:3001/recipe_to_local_s2?recipe=Name&BlendingPattern=High&L1=0&L4=0",
      },
    ]
  },
  led: {
    label: "LED",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/REFL?command=set_color&station=1&color=1",
    ws_msg: "{REFX,LD,CL}",
    fns: [
      {
        label: "Set Color",
        url: "http://localhost:3001/REFL?command=set_color&station=1&color=1",
      }
    ]
  },
  refx1: {
    label: "Refx1",
    ws_url: "",
    ping_url: "http://localhost:3001/REF1?command=getR1LMLs",
    ws_msg: "{REF1,LMSL1,",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF1?command=right_home_ref1&sp=1000",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF1?command=left_home_ref1&sp=1000",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF1?command=jog_right_ref1&sp=2000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF1?command=jog_left_ref1&sp=2000",
      },
      {
        label: "Home",
        url: "http://localhost:3001/REF1?command=home_ref1&sp=2000",
      },
      {
        label: "Get LMSL",
        url: "http://localhost:3001/REF1?command=getR1LMLs",
      },
      {
        label: "Get LMSR",
        url: "http://localhost:3001/REF1?command=getR1LMRs",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF1?command=getR1IRs",
      }
    ],
  },
  refx2: {
    label: "Refx2",
    ws_url: "",
    ping_url: "http://localhost:3001/REF1?command=getR2LMLs",
    ws_msg: "{REF2,LMSL2,",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF2?command=right_home_ref2&sp=1000",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF2?command=left_home_ref2&sp=1000",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF2?command=jog_right_ref2&sp=2000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF2?command=jog_left_ref2&sp=2000",
      },
      {
        label: "Home",
        url: "http://localhost:3001/REF2?command=home_ref2&sp=2000",
      },
      {
        label: "Get LMSL",
        url: "http://localhost:3001/REF2?command=getR2LMLs",
      },
      {
        label: "Get LMSR",
        url: "http://localhost:3001/REF2?command=getR1LMRs",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF2?command=getR2IRs",
      }
    ],
  },
  refx3: {
    label: "Refx3",
    ws_url: "",
    ping_url: "http://localhost:3001/REF3?command=glss_1",
    ws_msg: "{REF1,LMSL,",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF3?command=rh_1",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF3?command=lh_1",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF3?command=jr_1&spd=1000&acc=1000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF3?command=jl_1&spd=1000&acc=1000",
      },
      {
        label: "Go to Position",
        url: "http://localhost:3001/REF3?command=gtp_1&pos=0&spd=1000&acc=1000",
      },
      {
        label: "Go to Home from Left",
        url: "http://localhost:3001/REF3?command=gtil_1",
      },
      {
        label: "Go to Home from Right",
        url: "http://localhost:3001/REF3?command=gtir_1",
      },
      {
        label: "Set Default Position",
        url: "http://localhost:3001/REF3?command=sd_1&pos=0",
      },
      {
        label: "Set Position",
        url: "http://localhost:3001/REF3?command=sp_1&pos=0",
      },
      {
        label: "Get Position",
        url: "http://localhost:3001/REF3?command=gp_1",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF3?command=giss_1",
      },
      {
        label: "Get Left Switch",
        url: "http://localhost:3001/REF3?command=glss_1",
      },
      {
        label: "Get Right Switch",
        url: "http://localhost:3001/REF3?command=grss_1",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/REF3?command=ed_1",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/REF3?command=dd_1",
      }
    ],
  },
  refx4: {
    label: "Refx4",
    ws_url: "",
    ping_url: "http://localhost:3001/REF3?command=glss_1",
    ws_msg: "{REF2,LMSL,",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF3?command=rh_2",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF3?command=lh_2",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF3?command=jr_2&spd=1000&acc=1000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF3?command=jl_2&spd=1000&acc=1000",
      },
      {
        label: "Go to Position",
        url: "http://localhost:3001/REF3?command=gtp_2&pos=0&spd=1000&acc=1000",
      },
      {
        label: "Go to Home from Left",
        url: "http://localhost:3001/REF3?command=gtil_2",
      },
      {
        label: "Go to Home from Right",
        url: "http://localhost:3001/REF3?command=gtir_2",
      },
      {
        label: "Set Default Position",
        url: "http://localhost:3001/REF3?command=sd_2&pos=0",
      },
      {
        label: "Set Position",
        url: "http://localhost:3001/REF3?command=sp_2&pos=0",
      },
      {
        label: "Get Position",
        url: "http://localhost:3001/REF3?command=gp_2",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF3?command=giss_2",
      },
      {
        label: "Get Left Switch",
        url: "http://localhost:3001/REF3?command=glss_2",
      },
      {
        label: "Get Right Switch",
        url: "http://localhost:3001/REF3?command=grss_2",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/REF3?command=ed_2",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/REF3?command=dd_2",
      }
    ],
  },
  led2: {
    label: "LED2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/REF3?command=s1c&col=1",
    ws_msg: "{REF1,SC,CL}",
    fns: [
      {
        label: "Set Color1",
        url: "http://localhost:3001/REF3?command=s1c&col=1",
      },
      {
        label: "Set Color2",
        url: "http://localhost:3001/REF3?command=s2c&col=1",
      }
    ]
  },
  blender1: {
    label: "Blender1",
    ws_url: "",
    ping_url: "http://localhost:3001/BL1?command=get_Ir_state",
    ws_msg: "{B1,LMSI,",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/BL1?command=emergency_stop",
      },
      {
        label: "Blender Home",
        url: "http://localhost:3001/BL1?command=bgantry_home",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/BL1?command=blender_start",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/BL1?command=blender_stop",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/BL1?command=blender_run_timed&time_ms=5000",
      },
      {
        label: "BGantry Jog Up",
        url: "http://localhost:3001/BL1?command=bgantry_jog_up&speed=200",
      },
      {
        label: "BGantry Jog Down",
        url: "http://localhost:3001/BL1?command=bgantry_jog_down&speed=150",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/BL1?command=bgantry_goto_with_steps&given_position=0&speed=150&delay=500&steps=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/BL1?command=bgantry_goto&given_position=120&speed=150",
      },
      {
        label: "BGantry Home",
        url: "http://localhost:3001/BL1?command=bgantry_home",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/BL1?command=bgantry_clean",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/BL1?command=get_lmsHome_state",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/BL1?command=get_lmsclean_state",
      },
      {
        label: "Get IR State",
        url: "http://localhost:3001/BL1?command=get_Ir_state",
      },
      {
        label: "Set Mode",
        url: "http://localhost:3001/BL1?command=set_mode&mode=0",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/BL1?command=get_enc_val",
      }
    ],
  },
  cleaning1: {
    label: "Cleaning1",
    ws_url: "",
    ping_url: "http://localhost:3001/BL1?command=get_lmsup_state",
    ws_msg: "{B1,LMSU,",
    fns: [
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/C1?command=pump_run_timed&time_ms=500",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/C1?command=drain_open",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/C1?command=drain_close",
      },
      {
        label: "Get LMS Up State",
        url: "http://localhost:3001/BL1?command=get_lmsup_state",
      },
      {
        label: "Get LMS Down State",
        url: "http://localhost:3001/BL1?command=get_lmsdown_state",
      }
    ]
  },
  blender2: {
    label: "Blender2",
    ws_url: "",
    ping_url: "http://localhost:3001/BL1=2?command=get_Ir_state",
    ws_msg: "{B2,LMSI,",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/BL2?command=emergency_stop",
      },
      {
        label: "Blender Home",
        url: "http://localhost:3001/BL2?command=bgantry_home",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/BL2?command=blender_start",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/BL2?command=blender_stop",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/BL2?command=blender_run_timed&time_ms=5000",
      },
      {
        label: "BGantry Jog Up",
        url: "http://localhost:3001/BL2?command=bgantry_jog_up&speed=200",
      },
      {
        label: "BGantry Jog Down",
        url: "http://localhost:3001/BL2?command=bgantry_jog_down&speed=150",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/BL2?command=bgantry_goto_with_steps&given_position=0&speed=150&delay=500&steps=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/BL2?command=bgantry_goto&given_position=120&speed=150",
      },
      {
        label: "BGantry Home",
        url: "http://localhost:3001/BL2?command=bgantry_home",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/BL2?command=bgantry_clean",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/BL2?command=get_lmsHome_state",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/BL2?command=get_lmsclean_state",
      },
      {
        label: "Get IR State",
        url: "http://localhost:3001/BL2?command=get_Ir_state",
      },
      {
        label: "Set Mode",
        url: "http://localhost:3001/BL2?command=set_mode&mode=0",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/BL2?command=get_enc_val",
      }
    ],
  },
  cleaning2: {
    label: "Cleaning2",
    ws_url: "",
    ping_url: "http://localhost:3001/BL2?command=get_lmsup_state",
    ws_msg: "{B2,LMSU,",
    fns: [
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/C2?command=pump_run_timed&time_ms=500",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/C2?command=drain_open",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/C2?command=drain_close",
      },
      {
        label: "Get LMS Up State",
        url: "http://localhost:3001/BL2?command=get_lmsup_state",
      },
      {
        label: "Get LMS Down State",
        url: "http://localhost:3001/BL2?command=get_lmsdown_state",
      }
    ]
  },
  blender3: {
    label: "Blender3",
    ws_url: "",
    ping_url: "http://localhost:3001/BL3?command=guss&mod=B2",
    ws_msg: "{B2,LMSU,",
    fns: [
      {
        label: "Blender Home",
        url: "http://localhost:3001/BL3?command=bgh&spd=150",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/BL3?command=bgc&spd=150",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/BL3?command=bst",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/BL3?command=bsp",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/BL3?command=brt&time=5",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/BL3?command=bgs&pos=0&spd=150&del=500&stp=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/BL3?command=bgg&pos=0&spd=150",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/BL3?command=guss",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/BL3?command=gdss",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/BL3?command=gev",
      }
    ],
  },
  cleaning3: {
    label: "Cleaning3",
    ws_url: "",
    ping_url: "http://localhost:3001/CL3?command=guss",
    ws_msg: "{C2,LMSU,",
    fns: [
      {
        label: "Pump Start",
        url: "http://localhost:3001/CL3?command=cst",
      },
      {
        label: "Pump Stop",
        url: "http://localhost:3001/CL3?command=csp",
      },
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/CL3?command=crt&time=5",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/CL3?command=do&spd=255",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/CL3?command=dc&spd=255",
      },
      {
        label: "Get LMS Up State",
        url: "http://localhost:3001/CL3?command=guss",
      },
      {
        label: "Get LMS Down State",
        url: "http://localhost:3001/CL3?command=gdss",
      }
    ]
  },
  blender4: {
    label: "Blender4",
    ws_url: "",
    ping_url: "http://localhost:3001/BL4?command=guss&mod=B2",
    ws_msg: "{B2,LMSU,",
    fns: [
      {
        label: "Blender Home",
        url: "http://localhost:3001/BL4?command=bgh&spd=150",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/BL4?command=bgc&spd=150",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/BL4?command=bst",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/BL4?command=bsp",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/BL4?command=brt&time=5",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/BL4?command=bgs&pos=0&spd=150&del=500&stp=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/BL4?command=bgg&pos=0&spd=150",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/BL4?command=guss",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/BL4?command=gdss",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/BL4?command=gev",
      }
    ],
  },
  cleaning4: {
    label: "Cleaning4",
    ws_url: "",
    ping_url: "http://localhost:3001/CL4?command=guss",
    ws_msg: "{C2,LMSU,",
    fns: [
      {
        label: "Pump Start",
        url: "http://localhost:3001/CL4?command=cst",
      },
      {
        label: "Pump Stop",
        url: "http://localhost:3001/CL4?command=csp",
      },
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/CL4?command=crt&time=5",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/CL4?command=do&spd=255",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/CL4?command=dc&spd=255",
      },
      {
        label: "Get LMS Up State",
        url: "http://localhost:3001/CL4?command=guss",
      },
      {
        label: "Get LMS Down State",
        url: "http://localhost:3001/CL4?command=gdss",
      }
    ]
  },
  l1: {
    label: "Liquid 1",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/LIQ?command=connect",
    ws_msg: "{LQ,CN,CL}",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/LIQ?command=individual_start_1",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/LIQ?command=individual_stop_1",
      },
      {
        label: "Run Timed",
        url: "http://localhost:3001/LIQ?command=individual_run_time_1&dur=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/LIQ?command=individual_run_volume_1&dur=8000&pul=1",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/LIQ?command=disable_driver",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/LIQ?command=enable_driver",
      },
      {
        label: "Set Direction",
        url: "http://localhost:3001/LIQ?command=set_direction&dir=0",
      },
      {
        label: "Set Speed",
        url: "http://localhost:3001/LIQ?command=set_speed&sp=8500",
      },
      {
        label: "Connect",
        url: "http://localhost:3001/LIQ?command=connect",
      },
    ],
  },
  l2: {
    label: "Liquid 2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/LIQ?command=connect",
    ws_msg: "{LQ,CN,CL}",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/LIQ?command=individual_start_2",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/LIQ?command=individual_stop_2",
      },
      {
        label: "Run Timed",
        url: "http://localhost:3001/LIQ?command=individual_run_time_2&dur=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/LIQ?command=individual_run_volume_2&dur=8000&pul=1",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/LIQ?command=disable_driver",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/LIQ?command=enable_driver",
      },
      {
        label: "Set Direction",
        url: "http://localhost:3001/LIQ?command=set_direction&dir=0",
      },
      {
        label: "Set Speed",
        url: "http://localhost:3001/LIQ?command=set_speed&sp=8500",
      },
      {
        label: "Connect",
        url: "http://localhost:3001/LIQ?command=connect",
      },
    ],
  },
  l3: {
    label: "Liquid 3",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/LIQ?command=connect",
    ws_msg: "{LQ,CN,CL}",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/LIQ?command=individual_start_3",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/LIQ?command=individual_stop_3",
      },
      {
        label: "Run Timed",
        url: "http://localhost:3001/LIQ?command=individual_run_time_3&dur=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/LIQ?command=individual_run_volume_3&dur=8000&pul=1",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/LIQ?command=disable_driver",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/LIQ?command=enable_driver",
      },
      {
        label: "Set Direction",
        url: "http://localhost:3001/LIQ?command=set_direction&dir=0",
      },
      {
        label: "Set Speed",
        url: "http://localhost:3001/LIQ?command=set_speed&sp=8500",
      },
      {
        label: "Connect",
        url: "http://localhost:3001/LIQ?command=connect",
      },
    ],
  },
  l4: {
    label: "Liquid 4",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/LIQ?command=connect",
    ws_msg: "{LQ,CN,CL}",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/LIQ?command=individual_start_4",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/LIQ?command=individual_stop_4",
      },
      {
        label: "Run Timed",
        url: "http://localhost:3001/LIQ?command=individual_run_time_4&dur=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/LIQ?command=individual_run_volume_4&dur=8000&pul=1",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/LIQ?command=disable_driver",
      },
      {
        label: "Enable Driver",
        url: "http://localhost:3001/LIQ?command=enable_driver",
      },
      {
        label: "Set Direction",
        url: "http://localhost:3001/LIQ?command=set_direction&dir=0",
      },
      {
        label: "Set Speed",
        url: "http://localhost:3001/LIQ?command=set_speed&sp=8500",
      },
      {
        label: "Connect",
        url: "http://localhost:3001/LIQ?command=connect",
      },
    ],
  }
};

module.exports = { modules };
