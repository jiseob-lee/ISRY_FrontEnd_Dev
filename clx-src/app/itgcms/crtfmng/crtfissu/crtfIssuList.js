/************************************************
 * @파일명 : LvngCrtfList.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 4. 27. 오후 1:59:20
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.6.28, Kim MyeongHee] 디자인 수정
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 개별화(사례)관리 계획, 개별화(종결), 문제행동발생보고서, 심리평가보고서 목록에 출력 X
 */
function doFilter(args){
    var dsCrtfi = app.lookup("dsCrtfiSeCd");
    var authCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");

    if (authCd == "U07" || authCd == "U08"){
//        console.log(authCd + " : " + JSON.stringify(dsCrtfi.getRowDataRanged()));
        dsCrtfi.setFilter("CMMNS_CD_VALUE == \"07\" || CMMNS_CD_VALUE == \"08\" ? true : false");               
    }else if(authCd == "U09" || authCd == "U10"){
//        console.log(authCd + " : " + JSON.stringify(dsCrtfi.getRowDataRanged()));
        dsCrtfi.setFilter("CMMNS_CD_VALUE == \"06\" || CMMNS_CD_VALUE == \"07\" || CMMNS_CD_VALUE == \"08\" || CMMNS_CD_VALUE == \"13\" ? true : false");
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (!ValueUtil.isNull(voInitValue)) {
        var voDsMap = app.lookup("dmSearch");
        voDsMap.setValue("TRPR_NM", voInitValue["TRPR_NM"]);
        util.Control.redraw(app, "grpSearch");
    }
    var voDmsearch = app.lookup("dsCrtfiSeCd");
    
    for(var i=0; i<app.lookup("dsCommParam").getRowCount(); i++) {
        app.lookup("dsCommParam").setValue(i, "UNIT_CODE", untTaskwk);
    }
    
    var cmb1 = app.lookup("cmb1");
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            doFilter();
            
            // 검색조건 초기설정
            cmb1.selectItem(0);
            
            app.lookup("cmnDaterangePicker1").startDate = DateUtil.getFewMonthAgoDate(1, 0)['startDate'];
            app.lookup("cmnDaterangePicker1").endDate = DateUtil.getFewMonthAgoDate(1, 0)['endDate'];
            doList();
        }
    });
    
    var userUnt = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");
    var menuUnt = util.Auth.getMenuInfo(app, "UNT_TASKWK_SE_CD");
    var instSeCd = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");
    
    //여성가족부, 개발원 증명서 발급 불가
//    if((instSeCd == "4" || instSeCd == "1") || (menuUnt == userUnt && instSeCd == "4" || instSeCd == "1")){
//        app.lookup("btn1").visible = false;
//    }else {
//        app.lookup("btn1").visible = true;
//    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    doList();
}


/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CMouseEvent */ e) {
    var a = "";
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/crtfissuSelectPop", "등록할 증명서 선택", 440, 540, function(e) {
        
        var dialog = e.control;
        
        var voReturnVal = dialog.returnValue;
        
        if(voReturnVal != null){
            a = voReturnVal.CMMNS_CD_VALUE;
        }else{
            return;
        }
        
        switch (a) {
        case "01":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcCrtf", "서비스 이용 확인서(기간별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "02":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcDtlCrtf", "서비스 이용 상세 확인서(건별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "03":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/lvngCrtf", "입퇴소 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "04":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/rthousCrtf", "청소년쉼터 입소기간 확인서(임대주택 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "05":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/pensnCrtf", "청소년쉼터 입소기간 확인서(자립지원수당 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "06":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/slctnCrtf", "입교대상자 선정 통지서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "07":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/fnshCrtf", "입교수료 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "08":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendCrtf", "교육 참가자 출석 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "13":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendDtlCrtf", "교육 참가자 출석 확인서(건)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "09":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/careerCrtf", "종사자 상담경력 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "10":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/vltwrkCrtf", "청소년쉼터 자원봉사활동 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "11":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/crdlsCrtf", "학업중단 숙려제 실시 결과서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "17":
            console.log("case-17");
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngPlan", "개별화(사례)관리 계획", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
         
        case "18":
            console.log("case-18");        
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngTrmn", "개별화(사례)관리 종결보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        case "19":
            console.log("case-19");        
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/trlEvlReprts", "심리평가 결과 보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;            
            
        case "20":
            console.log("case-20");        
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/probmGhvr", "문제행동 발생보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;                                                
            
        case "12":
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/dscsnCrtf", "청소년상담1388 상담확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
                // 증명서발급목록 redraw
                doList();
            });
            break;
            
        default:
            break;
    }
    });
    
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var initValue = {}
    
    var dsCrtf = app.lookup("dsCrtfiSeCd");
    var cmb1 = app.lookup("cmb1");
//    switch (a) {
//        case "01":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcCrtf", "서비스 이용 확인서(기간별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "02":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcDtlCrtf", "서비스 이용 상세 확인서(건별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "03":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/lvngCrtf", "입퇴소 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "04":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/rthousCrtf", "청소년쉼터 입소기간 확인서(임대주택 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "05":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/pensnCrtf", "청소년쉼터 입소기간 확인서(자립지원수당 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "06":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/slctnCrtf", "입교대상자 선정 통지서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "07":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/fnshCrtf", "입교수료 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "08":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendCrtf", "교육 참가자 출석 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "13":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendDtlCrtf", "교육 참가자 출석 확인서(건)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "09":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/careerCrtfCopy", "종사자 상담경력 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "10":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/vltwrkCrtf", "청소년쉼터 자원봉사활동 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "11":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/crdlsCrtf", "학업중단 숙려제 실시 결과서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "17":
//            console.log("case-17");
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngPlan", "개별화(사례)관리 계획", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//         
//        case "18":
//            console.log("case-18");        
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngTrmn", "개별화(사례)관리 종결보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        case "19":
//            console.log("case-19");        
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/trlEvlReprts", "심리평가 결과 보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;            
//            
//        case "20":
//            console.log("case-20");        
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/probmGhvr", "문제행동 발생보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;                                                
//            
//        case "12":
//            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/dscsnCrtf", "청소년상담1388 상담확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
//                // 증명서발급목록 redraw
//                doList();
//            });
//            break;
//            
//        default:
//            if (cmb1.value == '') {
//                util.Msg.alert(app, "WRN-M001", "증명서 구분", function() {}, "경고");
//            }
//            break;
//    }
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    
    var voCrtfCd = app.lookup("cmb1");
    var voTrprNm = app.lookup("ipb1");
    var voInstNm = app.lookup("ipb2");
    
    // 증명서 콤보박스 및 대상자명 초기화
    voCrtfCd.selectItem(0);
    voTrprNm.clear();
    
    util.DataMap.setValue(app, "dmSearch", "BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    util.Control.redraw(app, "grpSearch");
    voInstNm.clear();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
     
    var voGrdList = app.lookup("grdList");
    var voDsList = app.lookup("dsList");
    var voDmRenu = app.lookup("dmRenu");
    
    var rowIdx = voGrdList.getSelectedRowIndex();
    var selectedRow = voDsList.getRowData(rowIdx);
    
    var dialog = "";
    var isSave = "";
    
    voDmRenu.setValue("CRTF_ISSU_MNG_NO", voDsList.getValue(rowIdx, "CRTF_ISSU_MNG_NO"));
    voDmRenu.setValue("CRTF_SE_CD", voDsList.getValue(rowIdx, "CRTF_SE_CD"));
    
    var voInitValue = voDmRenu.getDatas();
    
    if (voInitValue.CRTF_SE_CD.valueOf() == "01") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcCrtf", "서비스 이용 확인서(기간별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "02") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/srvcDtlCrtf", "서비스 이용 확인서(건별)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "03") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/lvngCrtf", "입퇴소 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "04") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/rthousCrtf", "청소년쉼터 입소기간 확인서(임대주택 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "05") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/pensnCrtf", "청소년쉼터 입소기간 확인서(자립지원수당 신청용)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "06") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/slctnCrtf", "입교대상자 선정 통지서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "07") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/fnshCrtf", "입교수료 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "08") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendCrtf", "교육참가자 출석 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "13") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/atendDtlCrtf", "교육참가자 출석 확인서(건)", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "09") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/careerCrtf", "종사자 상담경력 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "10") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/vltwrkCrtf", "청소년쉼터 자원봉사활동 확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "11") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/crdlsCrtf", "학업중단 숙려제 실시 결과서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "17") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngPlan", "개별화(사례)관리 계획", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "18") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/casemngTrmn", "개별화(사례)관리 종결보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "19") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/trlEvlReprts", "심리평가 결과 보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "20") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/probmGhvr", "문제행동 발생보고서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            
        }, voInitValue);                                
    } else if (voInitValue.CRTF_SE_CD.valueOf() == "12") {
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/dscsnCrtf", "청소년상담1388 상담확인서", 940, 760, function( /* cpr.events.CMouseEvent */ e) {
            dialog = e.control;
            isSave = dialog.returnValue;
            if(isSave) {
                doList("save");
            }
        }, voInitValue);
    }
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
