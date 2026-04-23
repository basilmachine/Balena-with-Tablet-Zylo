const modules = {
    REFX: {
        set_color: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REFL,LD,CL}",
            wait_time: 5000,
        },
        getR1IRs: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,IR1,",
            wait_time: 1000,
        },
        getR2IRs: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,IR2,",
            wait_time: 1000,
        },
        home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,H,",
            wait_time: 20000,
            responses: [
                "{REF1,H,CL}",
                "{REF1,H,ERT}",
                "{REF1,H,ERR}",
                "{REF1,H,ERN}",
            ]
        },
        home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,H,",
            wait_time: 20000,
            responses: [
                "{REF2,H,CL}",
                "{REF2,H,ERT}",
                "{REF2,H,ERR}",
                "{REF2,H,ERN}",
            ]
        },
        left_home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JL,",
            wait_time: 20000,
            responses: [
                "{REF1,JL,CL}",
                "{REF1,JL,ERT}",
                "{REF1,JL,ERR}",
                "{REF1,JL,ERN}",
            ]
        },
        right_home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,RH,",
            wait_time: 20000,
            responses: [
                "{REF1,RH,CL}",
                "{REF1,RH,ERT}",
                "{REF1,RH,ERL}",
                "{REF1,RH,ERN}",
            ]
        },
        left_home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JL,",
            wait_time: 20000,
            responses: [
                "{REF2,JL,CL}",
                "{REF2,JL,ERT}",
                "{REF2,JL,ERR}",
                "{REF2,JL,ERN}",
            ]
        },
        right_home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,RH,",
            wait_time: 20000,
            responses: [
                "{REF2,RH,CL}",
                "{REF2,RH,ERT}",
                "{REF2,RH,ERL}",
                "{REF2,RH,ERN}",
            ]
        },
        jog_left_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JL,",
            wait_time: 20000,
            responses: [
                "{REF1,JL,CL}",
                "{REF1,JL,ERT}",
                "{REF1,JL,ERR}",
                "{REF1,JL,ERN}",
            ]
        },
        jog_right_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JR,",
            wait_time: 20000,
            responses: [
                "{REF1,JR,CL}",
                "{REF1,JR,ERT}",
                "{REF1,JR,ERL}",
                "{REF1,JR,ERN}",
            ]
        },
        jog_left_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JL,",
            wait_time: 20000,
            responses: [
                "{REF2,JL,CL}",
                "{REF2,JL,ERT}",
                "{REF2,JL,ERR}",
                "{REF2,JL,ERN}",
            ]
        },
        jog_right_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JR,",
            wait_time: 20000,
            responses: [
                "{REF2,JR,CL}",
                "{REF2,JR,ERT}",
                "{REF2,JR,ERL}",
                "{REF2,JR,ERN}",
            ]
        },
        dd_ref1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,DD,CL}",
            wait_time: 5000,
        },
        dd_ref2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,DD,CL}",
            wait_time: 5000,
        },
        ed_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,ED,CL}",
            wait_time: 5000,
        },
        ed_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,ED,CL}",
            wait_time: 5000,
        },
        dd_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,DD,CL}",
            wait_time: 5000,
        },
        dd_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,DD,CL}",
            wait_time: 5000,
        },
        sc_1: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,SC,CL}",
            wait_time: 8000,
        },
        sc_2: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,SC,CL}",
            wait_time: 8000,
        },
        giss_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,RPIR,",
            wait_time: 1000,
        },
        giss_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,RPIR,",
            wait_time: 1000,
        },
        rh_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,RH,",
            wait_time: 20000,
            responses: [
                "{REF1,RH,CL}",
                "{REF1,RH,ERT}",
                "{REF1,RH,ERR}",
                "{REF1,RH,ERN}",
            ]
        },
        rh_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,RH,",
            wait_time: 20000,
            responses: [
                "{REF2,RH,CL}",
                "{REF2,RH,ERT}",
                "{REF2,RH,ERR}",
                "{REF2,RH,ERN}",
            ]
        },
        lh_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,LH,",
            wait_time: 20000,
            responses: [
                "{REF1,LH,CL}",
                "{REF1,LH,ERT}",
                "{REF1,LH,ERR}",
                "{REF1,LH,ERN}",
            ]
        },
        lh_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,LH,",
            wait_time: 20000,
            responses: [
                "{REF2,LH,CL}",
                "{REF2,LH,ERT}",
                "{REF2,LH,ERR}",
                "{REF2,LH,ERN}",
            ]
        },
        jr_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JR,",
            wait_time: 20000,
            responses: [
                "{REF1,JR,CL}",
                "{REF1,JR,ERT}",
                "{REF1,JR,ERR}",
                "{REF1,JR,ERN}",
            ]
        },
        jr_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JR,",
            wait_time: 20000,
            responses: [
                "{REF2,JR,CL}",
                "{REF2,JR,ERT}",
                "{REF2,JR,ERR}",
                "{REF2,JR,ERN}",
            ]
        },
        jl_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JL,",
            wait_time: 20000,
            responses: [
                "{REF1,JL,CL}",
                "{REF1,JL,ERT}",
                "{REF1,JL,ERR}",
                "{REF1,JL,ERN}",
            ]
        },
        jl_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JL,",
            wait_time: 20000,
            responses: [
                "{REF2,JL,CL}",
                "{REF2,JL,ERT}",
                "{REF2,JL,ERR}",
                "{REF2,JL,ERN}",
            ]
        },
        gtil_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{REF1,GTIL,",
            wait_time: 20000,
            responses: [
                "{REF1,GTIL,CL}",
                "{REF1,GTIL,ERT}",
                "{REF1,GTIL,ERL}",
                "{REF1,GTIL,ERN}",
            ],
            critical_retry_command: {
                "{REF1,GTIL,ERR}": [
                    { command: "gtir_1" }
                ]
            }
        },
        gtil_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{REF2,GTIL,",
            wait_time: 20000,
            responses: [
                "{REF2,GTIL,CL}",
                "{REF2,GTIL,ERT}",
                "{REF2,GTIL,ERL}",
                "{REF2,GTIL,ERN}",
            ],
            critical_retry_command: {
                "{REF2,GTIL,ERR}": [
                    { command: "gtir_2" }
                ]
            }
        },
        gtir_1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{REF1,GTIR,",
            wait_time: 20000,
            responses: [
                "{REF1,GTIR,CL}",
                "{REF1,GTIR,ERT}",
                "{REF1,GTIR,ERR}",
                "{REF1,GTIR,ERN}",
            ],
            critical_retry_command: {
                "{REF1,GTIR,ERL}": [
                    { command: "gtil_1" }
                ]
            }
        },
        gtir_2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{REF2,GTIR,",
            wait_time: 20000,
            responses: [
                "{REF2,GTIR,CL}",
                "{REF2,GTIR,ERT}",
                "{REF2,GTIR,ERR}",
                "{REF2,GTIR,ERN}",
            ],
            critical_retry_command: {
                "{REF2,GTIR,ERL}": [
                    { command: "gtil_2" }
                ]
            }
        },
        sd_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,SDP,CL,",
            wait_time: 5000,
        },
        sd_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,SDP,CL,",
            wait_time: 5000,
        }
    },
    LIQ: {
        individual_start_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L1,STR,CL}",
            wait_time: 5000
        },
        individual_stop_1: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L1,STP,CL}",
            wait_time: 5000
        },
        individual_start_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L2,STR,CL}",
            wait_time: 5000
        },
        individual_stop_2: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L2,STP,CL}",
            wait_time: 5000
        },
        individual_start_3: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L3,STR,CL}",
            wait_time: 5000
        },
        individual_stop_3: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L3,STP,CL}",
            wait_time: 5000
        },
        individual_start_4: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L4,STR,CL}",
            wait_time: 5000
        },
        individual_stop_4: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L4,STP,CL}",
            wait_time: 5000
        },
        individual_run_time_1: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L1,RT,CL}",
            wait_time: 50000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "conect" }
                ]
            }
        },
        individual_run_time_2: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L2,RT,CL}",
            wait_time: 50000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "conect" }
                ]
            }
        },
        individual_run_time_3: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L3,RT,CL}",
            wait_time: 50000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "conect" }
                ]
            }
        },
        individual_run_time_4: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L4,RT,CL}",
            wait_time: 50000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "conect" }
                ]
            }
        },
        individual_run_volume_1: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L1,RV,",
            wait_time: 50000,
            responses: [
                "{L1,RV,CL}",
                "{L1,RV,ER}"
            ],
            responses: [
                "{L1,RV,CL}",
                "{L1,RV,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "connct" }
                ]
            }
        },
        individual_run_volume_2: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L2,RV,",
            wait_time: 50000,
            responses: [
                "{L2,RV,CL}",
                "{L2,RV,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "connct" }
                ]
            }
        },
        individual_run_volume_3: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L3,RV,",
            wait_time: 50000,
            responses: [
                "{L3,RV,CL}",
                "{L3,RV,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "connct" }
                ]
            }
        },
        individual_run_volume_4: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L4,RV,",
            wait_time: 50000,
            responses: [
                "{L4,RV,CL}",
                "{L4,RV,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "connct" }
                ]
            }
        },
        set_direction: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{LQ,SD,CL}",
            wait_time: 5000
        },
        set_speed: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{LQ,SS,CL}",
            wait_time: 5000
        },
        enable_driver: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{LQ,ED,CL}",
            wait_time: 5000
        },
        disable_driver: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{LQ,DD,CL}",
            wait_time: 5000
        },
        connect: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{LQ,CN,CL}",
            wait_time: 5000
        },
    },
    B1C1: {
        blender_start: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BLM,STR,",
            wait_time: 5000,
            responses: [
                "{B1,BLM,STR,CL}",
                "{B1,BLM,STR,ER}",
                "{B1,BLM,STR,ERC}",
            ],
            critical_retry_command: {
                "{B1,BLM,STR,ERP}": [
                    { mod: "BL", command: "bgantry_home" },
                    { mod: "BL", command: "bgantry_goto", position: "85", speed: "150" },
                    { mod: "BL", command: "blender_start" },
                ],
                "{B1,BLM,STR,ER}": [
                    { mod: "BL", command: "bgantry_home" },
                    { mod: "BL", command: "bgantry_goto", position: "85", speed: "150" },
                    { mod: "BL", command: "blender_start" },
                ]
            }
        },
        blender_stop: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BLM,STP,",
            wait_time: 5000,
            responses: [
                "{B1,BLM,STP,CL}",
                "{B1,BLM,STP,ER}"
            ]
        },
        set_mode: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,SM,",
            wait_time: 5000,
            responses: [
                "{B1,SM,1}",
                "{B1,SM,0}"
            ]
        },
        blender_run_timed: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BRT,",
            wait_time: 15000,
            responses: [
                "{B1,BRT,CL}",
                "{B1,BRT,ERT}"
            ]
        },
        bgantry_home: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGH,",
            wait_time: 15000,
            responses: [
                "{B1,BGH,CL}",
                "{B1,BGH,ERT}",
                "{B1,BGH,ERD}",
                "{B1,BGH,ERN}"
            ]
        },
        bgantry_clean: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BGC,",
            wait_time: 20000,
            responses: [
                "{B1,BGC,CL}",
                "{B1,BGC,ERT}",
                "{B1,BGC,ERH}",
                "{B1,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B1,BGC,ER}": [
                    { mod: "BL", command: "bgantry_home" },
                    { mod: "BL", command: "bgantry_clean" },
                ]
            }
        },
        bgantry_goto: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGG,",
            wait_time: 15000,
            responses: [
                "{B1,BGG,CL}",
                "{B1,BGG,ER}"
            ]
        },
        bgantry_goto_with_steps: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGS,",
            wait_time: 45000,
            responses: [
                "{B1,BGS,CL}",
                "{B1,BGS,ER}"
            ]
        },
        get_enc_val: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B1,ENCV,",
            wait_time: 5000
        },
        pump_run_timed: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{B1,PUMP,",
            wait_time: 15000,
            critical_retry_command: {
                "Promise Error": [
                    { mod: "BL", command: "get_enc_val" }
                ]
            }
        },
        drain_close: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,CD,",
            wait_time: 25000,
            responses: [
                "{B1,CD,CL}",
                "{B1,CD,ERT}",
                "{B1,CD,ERU}",
                "{B1,CD,ERN}"
            ]
        },
        drain_open: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,OD,",
            wait_time: 15000,
            responses: [
                "{B1,OD,CL}",
                "{B1,OD,ERT}",
                "{B1,OD,ERU}",
                "{B1,OD,ERN}"
            ]
        },
        bst: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BST,",
            wait_time: 5000,
            responses: [
                "{B1,BST,CL}"
            ],
            critical_retry_command: {
                "{B1,BST,ERP}": [
                    { mod: "B1", command: "bgh", spd: "150" },
                    { mod: "B1", command: "bgg", pos: "98", spd: "150" },
                    { mod: "B1", command: "bst" }
                ]
            }
        },
        bsp: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B1,BSP,",
            wait_time: 5000,
            responses: [
                "{B1,BST,CL}"
            ],
        },
        brt: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BRT,",
            wait_time: 15000,
            responses: [
                "{B1,BRT,CL}"
            ],
            critical_retry_command: {
                "{B1,BRT,ERP}": [
                    { mod: "B1", command: "bgh", spd: "150" },
                    { mod: "B1", command: "bgc", spd: "150" },
                    { mod: "B1", command: "brt", time: "10" }
                ]
            }
        },
        bgh: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGH,",
            wait_time: 15000,
            responses: [
                "{B1,BGH,CL}",
                "{B1,BGH,ERT}",
                "{B1,BGH,ERD}",
                "{B1,BGH,ERN}"
            ]
        },
        bgc: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BGC,",
            wait_time: 20000,
            responses: [
                "{B1,BGC,CL}",
                "{B1,BGC,ERT}",
                "{B1,BGC,ERH}",
                "{B1,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B1,BGC,ER}": [
                    { mod: "B1", command: "bgh", spd: "150" },
                    { mod: "B1", command: "bgc", spd: "150" },
                ]
            }
        },
        bgg: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BGG,",
            wait_time: 15000,
            responses: [
                "{B1,BGG,CL}",
                "{B1,BGG,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B1", command: "bsg" },
                ]
            }
        },
        bgs: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BGS,",
            wait_time: 30000,
            responses: [
                "{B1,BGS,CL}",
                "{B1,BGS,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B1", command: "bsg" },
                ]
            }
        },
        bsg: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B1,BSG,",
            wait_time: 5000
        },
        gev: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B1,ENC,",
            wait_time: 5000
        },
        csp: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{C1,CSP,",
            wait_time: 5000
        },
        crt: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{C1,CRT,",
            wait_time: 75000,
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B1", command: "gev" }
                ]
            }
        },
        dc: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C1,CD,",
            wait_time: 25000,
            responses: [
                "{C1,CD,CL}",
                "{C1,CD,ERT}",
                "{C1,CD,ERU}",
                "{C1,CD,ERN}"
            ]
        },
        do: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C1,OD,",
            wait_time: 15000,
            responses: [
                "{C1,OD,CL}",
                "{C1,OD,ERT}",
                "{C1,OD,ERU}",
                "{C1,OD,ERN}"
            ]
        },
    },
    B2C2: {
        blender_start: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BLM,STR,",
            wait_time: 5000,
            responses: [
                "{B2,BLM,STR,CL}",
                "{B2,BLM,STR,ER}",
                "{B2,BLM,STR,ERC}",
            ],
            critical_retry_command: {
                "{B2,BLM,STR,ERP}": [
                    { mod: "B2", command: "bgantry_home" },
                    { mod: "B2", command: "bgantry_goto", position: "85", speed: "150" },
                    { mod: "B2", command: "blender_start" },
                ],
                "{B2,BLM,STR,ER}": [
                    { mod: "B2", command: "bgantry_home" },
                    { mod: "B2", command: "bgantry_goto", position: "85", speed: "150" },
                    { mod: "B2", command: "blender_start" },
                ]
            }
        },
        blender_stop: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BLM,STP,",
            wait_time: 5000,
            responses: [
                "{B2,BLM,STP,CL}",
                "{B2,BLM,STP,ER}"
            ]
        },
        set_mode: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,SM,",
            wait_time: 5000,
            responses: [
                "{B2,SM,1}",
                "{B2,SM,0}"
            ]
        },
        blender_run_timed: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BRT,",
            wait_time: 15000,
            responses: [
                "{B2,BRT,CL}",
                "{B2,BRT,ERT}"
            ]
        },
        bgantry_home: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGH,",
            wait_time: 15000,
            responses: [
                "{B2,BGH,CL}",
                "{B2,BGH,ERT}",
                "{B2,BGH,ERI}",
                "{B2,BGH,ERD}",
                "{B2,BGH,ERN}"
            ]
        },
        bgantry_clean: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BGC,",
            wait_time: 20000,
            responses: [
                "{B2,BGC,CL}",
                "{B2,BGC,ERT}",
                "{B2,BGC,ERH}",
                "{B2,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B2,BGC,ER}": [
                    { mod: "B2", command: "bgantry_home" },
                    { mod: "B2", command: "bgantry_clean" },
                ]
            }
        },
        bgantry_goto: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGG,",
            wait_time: 15000,
            responses: [
                "{B2,BGG,CL}",
                "{B2,BGG,ER}"
            ]
        },
        bgantry_goto_with_steps: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGS,",
            wait_time: 25000,
            responses: [
                "{B2,BGS,CL}",
                "{B2,BGS,ER}"
            ]
        },
        get_enc_val: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B2,ENCV,",
            wait_time: 5000
        },
        pump_run_timed: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{B2,PUMP,",
            wait_time: 15000,
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B2", command: "get_enc_val" }
                ]
            }
        },
        drain_close: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,CD,",
            wait_time: 25000,
            responses: [
                "{B2,CD,CL}",
                "{B2,CD,ERT}",
                "{B2,CD,ERU}",
                "{B2,CD,ERN}"
            ]
        },
        drain_open: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,OD,",
            wait_time: 15000,
            responses: [
                "{B2,OD,CL}",
                "{B2,OD,ERT}",
                "{B2,OD,ERU}",
                "{B2,OD,ERN}"
            ]
        },
        bst: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BST,",
            wait_time: 5000,
            responses: [
                "{B2,BST,CL}"
            ],
            critical_retry_command: {
                "{B2,BST,ERP}": [
                    { mod: "B2", command: "bgh", spd: "150" },
                    { mod: "B2", command: "bgg", pos: "95", spd: "150" },
                    { mod: "B2", command: "bst" }
                ]
            }
        },
        bsp: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B2,BSP,",
            wait_time: 5000,
            responses: [
                "{B2,BST,CL}"
            ],
        },
        brt: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BRT,",
            wait_time: 15000,
            responses: [
                "{B2,BRT,CL}"
            ],
            critical_retry_command: {
                "{B2,BRT,ERP}": [
                    { mod: "B2", command: "bgh", spd: "150" },
                    { mod: "B2", command: "bgc", spd: "150" },
                    { mod: "B2", command: "brt", time: "10" },
                ]
            }
        },
        bgh: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGH,",
            wait_time: 15000,
            responses: [
                "{B2,BGH,CL}",
                "{B2,BGH,ERT}",
                "{B2,BGH,ERD}",
                "{B2,BGH,ERN}"
            ]
        },
        bgc: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BGC,",
            wait_time: 20000,
            responses: [
                "{B2,BGC,CL}",
                "{B2,BGC,ERT}",
                "{B2,BGC,ERH}",
                "{B2,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B2,BGC,ER}": [
                    { mod: "B2", command: "bgh", spd: "150" },
                    { mod: "B2", command: "bgc", spd: "150" },
                ]
            }
        },
        bgg: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BGG,",
            wait_time: 15000,
            responses: [
                "{B2,BGG,CL}",
                "{B2,BGG,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B2", command: "bsg" },
                ]
            }
        },
        bgs: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BGS,",
            wait_time: 30000,
            responses: [
                "{B2,BGS,CL}",
                "{B2,BGS,ER}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B2", command: "bsg" },
                ]
            }
        },
        bsg: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B2,BSG,",
            wait_time: 5000
        },
        gev: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B2,ENC,",
            wait_time: 5000
        },
        csp: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{C2,CSP,",
            wait_time: 5000
        },
        crt: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{C2,CRT,",
            wait_time: 75000,
            critical_retry_command: {
                "Promise Error": [
                    { mod: "B2", command: "gev" }
                ]
            }
        },
        dc: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C2,CD,",
            wait_time: 25000,
            responses: [
                "{C2,CD,CL}",
                "{C2,CD,ERT}",
                "{C2,CD,ERU}",
                "{C2,CD,ERN}"
            ]
        },
        do: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C2,OD,",
            wait_time: 15000,
            responses: [
                "{C2,OD,CL}",
                "{C2,OD,ERT}",
                "{C2,OD,ERU}",
                "{C2,OD,ERN}"
            ]
        },
    },
};

module.exports = modules;