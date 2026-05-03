/************************************************
 * @파일명 : bbscrsList.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 21. 오전 11:44:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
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
 * 오픈채팅 탭 모바일연계상담 상세 조회
 * @param initValue 
 */
function openBbsmcrDetail_1(initValue) {
    util.Dialog.open(app, "app/couns/constt/bbsmcr/bbsmcrDetail_1", "(모바일)연계상담 상세", 940, 760, function() {
        
    }, initValue);
}

/**
 * 그리드 연계상담필드 클릭 
 */
function openIndvDetail(initValue) {
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function(e) {
        doList(); // 재조회
    }, initValue);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    
    util.Submit.send(app, "subOnLoad", function() {
        var dmSearchParam = app.lookup("dmSearchParam");
        var userName = userInfo["USER_NM"];
        var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
        
        // 그룹권한구분코드 340(기관-담당자)
        if (userGroupAuthrt == "340")
            dmSearchParam.setValue("CNSLTNT_NM_ENCPT", userName);
        
        util.DataMap.setValue(app, "dmTab", "TAB", "1");
        doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    //	// 그리드 데이터 변경사항 체크
    //	if (util.Grid.isModified(app, "grdId", "CRM")) {
    //		return false;
    //	}
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    //	util.DataMap.reset(app, "dmTime");
    doList();
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTabBbscttCrisisMngSelectionChange(e) {
    var tabBbscttCrisisMng = e.control;
    var tab = app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id;
    util.DataMap.setValue(app, "dmTab", "TAB", tab);
    doList();
}

function openIndvList_1(initValue) {
    
    console.log(" initValue ===> " + initValue)
    
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvList", "연계 상담 게시판(개인)", 940, 760, function() {
        
    }, initValue);
    
}

function openIndvList_2(initValue) {
    util.Dialog.open(app, "app/couns/constt/bbsmcr/bbsmcrDetail_2", "사후관리 작성", 940, 760, function() {
        
    }, initValue);
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) { //비밀
    var btn1 = e.control;
    
    var idx = util.Grid.getIndex(app, "grdList1");
    var num = util.DataSet.getValue(app, "dsBoardList1", idx, "NUM");
    if (num == 1) {
        
        //비밀 상세
        var initValue = {
            tab: app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            clienaId: util.DataSet.getValue(app, "dsBoardList1", idx, "CLIENA_ID"),
            type: "READ",
            bbscttNo: util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_TYPE_SE_CD"),
        };
        
        openIndvList_1(initValue);
        
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList1", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList1", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList1", idx, "BBSCTT_TYPE_SE_CD")
            
        }
        
        // console.log(" ttt1 indexNo ===> " + 'indexNo')
        // console.log(" ttt1 aftfctNo ===> " + 'aftfctNo')
        // console.log(" initValue ===> " + initValue)
        
        openIndvList_2(initValue);
        
    }
    
}

/*
 * "Button" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) { //공개
    var btn2 = e.control;
    
    // var idx = util.Grid.getIndex(app, "grdList2");
    // var initValue={
    //     tab : app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
    //     clienaId : util.DataSet.getValue(app, "dsBoardList2", idx, "CLIENA_ID")
    // };
    
    // openIndvList_1(initValue);
    
    var idx = util.Grid.getIndex(app, "grdList2");
    var num = util.DataSet.getValue(app, "dsBoardList2", idx, "NUM");
    if (num == 1) {
        
        //공개 상세
        var initValue = {
            tab: app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            clienaId: util.DataSet.getValue(app, "dsBoardList2", idx, "CLIENA_ID"),
            type: "READ",
            bbscttNo: util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_TYPE_SE_CD"),
        };
        
        openIndvList_1(initValue);
        
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList2", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList2", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList2", idx, "BBSCTT_TYPE_SE_CD")
        }
        
        openIndvList_2(initValue);
        
    }
}

/*
 * "Button" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) { //네이버
    var btn3 = e.control;
    var idx = util.Grid.getIndex(app, "grdList3");
    var num = util.DataSet.getValue(app, "dsBoardList3", idx, "NUM");
    
    if (num == 1) {
        /*        
        //네이버 상세
        var initValue={
            tab : app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            clienaId : util.DataSet.getValue(app, "dsBoardList3", idx, "CLIENA_ID"),
            type : "READ",
            bbscttNo : util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd : util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_TYPE_SE_CD"),
        };
        
        openIndvList_1(initValue);
        */
        var initValue = {
            bbscttNo: util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_TYPE_SE_CD")
        };
        
        openIndvDetail(initValue);
        
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList3", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList3", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList3", idx, "BBSCTT_TYPE_SE_CD")
        }
        
        openIndvList_2(initValue);
        
    }
}

/*
 * "Button" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) { //채팅
    var btn4 = e.control;
    var idx = util.Grid.getIndex(app, "grdList4");
    var num = util.DataSet.getValue(app, "dsBoardList4", idx, "NUM");
    if (num == 1) {
        //채팅 상세
        // 연계상세화면
        //        var initValue={
        //            bbscttNo        : util.DataSet.getValue(app, "dsBoardList4", idx, "CHRO_NO")            // 게시글 고유번호 or 채팅방번호 셋팅
        //            , bbscttCd      : "24"                                                                  // 게시글유형구분코드
        //            , clienaId      : util.DataSet.getValue(app, "dsBoardList4", idx, "CLIENA_ID")          // 내담자Id
        //            , clienaNm      : util.DataSet.getValue(app, "dsBoardList4", idx, "CLIENA_NM")          // 내담자명
        //            , chttTypeSeCd  : util.DataSet.getValue(app, "dsBoardList4", idx, "CHTT_TYPE_SE_CD")    // 채팅유형구분 - 채팅만 셋팅
        //        };
        //        openIndvDetail(initValue);
        
        var initValue = {
            tab: app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            clienaId: util.DataSet.getValue(app, "dsBoardList4", idx, "CLIENA_ID"),
            type: "READ",
            bbscttNo: util.DataSet.getValue(app, "dsBoardList4", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList4", idx, "BBSCTT_TYPE_SE_CD"),
        };
        openIndvList_1(initValue);
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList4", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList4", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList4", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList4", idx, "BBSCTT_TYPE_SE_CD")
        }
        openIndvList_2(initValue);
    }
}

/*
 * "Button" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) { //솔로봇
    var btn5 = e.control;
    
    var idx = util.Grid.getIndex(app, "grdList5");
    var num = util.DataSet.getValue(app, "dsBoardList5", idx, "NUM");
    if (num == 1) {
        
        //솔로봇  상세
        var initValue = {
            tab: app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            clienaId: util.DataSet.getValue(app, "dsBoardList5", idx, "CLIENA_ID"),
            type: "READ",
            bbscttNo: util.DataSet.getValue(app, "dsBoardList5", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList5", idx, "BBSCTT_TYPE_SE_CD"),
        };
        
        openIndvList_1(initValue);
        
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList5", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList5", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList5", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList5", idx, "BBSCTT_TYPE_SE_CD")
        }
        
        openIndvList_2(initValue);
        
    }
    
}

/*
 * "Button" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(e) { //아웃리치
    var btn6 = e.control;
    
    // var idx = util.Grid.getIndex(app, "grdList6");
    // var initValue={
    //     tab : app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
    //     consttId : util.DataSet.getValue(app, "dsBoardList6", idx, "CONSTT_ID")
    // };
    // openIndvList_1(initValue);
    
    var idx = util.Grid.getIndex(app, "grdList6");
    var num = util.DataSet.getValue(app, "dsBoardList6", idx, "NUM");
    if (num == 1) {
        /*
        //아웃리치 상세    
        var initValue={
            tab : app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            type : "READ",
            consttId : util.DataSet.getValue(app, "dsBoardList6", idx, "CONSTT_ID"),
          //  clienaId : util.DataSet.getValue(app, "dsBoardList6", idx, "CLIENA_ID"),
            bbscttNo : util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd : util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_TYPE_SE_CD")
        };
        
        openIndvList_1(initValue);
        */
        
        var initValue = {
            bbscttNo: util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_TYPE_SE_CD")
        };
        
        openIndvDetail(initValue);
    } else if (num == 2) {
        
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList6", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList6", idx, "AFTFCT_MNG_ESNTAL_NO"),
            bbscttNo: util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList6", idx, "BBSCTT_TYPE_SE_CD")
        }
        
        //  console.log(" ttt6 indexNo ===> " + indexNo)
        //  console.log(" ttt6 aftfctNo ===> " + 'aftfctNo')
        console.log(" ttt6 initValue ====> " + initValue)
        
        openIndvList_2(initValue);
        
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    app.close();
}

/*
 * 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    // 오픈채팅 탭 연계상담 필드 클릭
    var btn7 = e.control;
    var idx = util.Grid.getIndex(app, "grdList7");
    var num = util.DataSet.getValue(app, "dsBoardList7", idx, "NUM");
    
    if (num == 1) {
        //아웃리치 상세    
        /*
        var initValue={
            tab : app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id,
            type : "READ",
            //consttId : util.DataSet.getValue(app, "dsBoardList7", idx, "CONSTT_ID"),
            clienaId : util.DataSet.getValue(app, "dsBoardList7", idx, "CONSTT_ID"),
            bbscttNo : util.DataSet.getValue(app, "dsBoardList7", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd : util.DataSet.getValue(app, "dsBoardList7", idx, "BBSCTT_TYPE_SE_CD")
        };        
        openIndvList_1(initValue);
        */
        var initValue = {
            bbscttNo: util.DataSet.getValue(app, "dsBoardList7", idx, "BBSCTT_ESNTAL_NO"),
            bbscttCd: util.DataSet.getValue(app, "dsBoardList7", idx, "BBSCTT_TYPE_SE_CD")
        };
        
        openIndvDetail(initValue);
        
    } else if (num == 2) {
        //사후관리 상세
        var initValue = {
            type: "READ",
            indexNo: util.DataSet.getValue(app, "dsBoardList7", idx, "INDEX_SN"),
            aftfctNo: util.DataSet.getValue(app, "dsBoardList7", idx, "AFTFCT_MNG_ESNTAL_NO")
        };
        openIndvList_2(initValue);
    }
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdList4RowDblclick(e) {
    var grdList4 = e.control;
    
    var idx = 0;
    var tab = app.lookup("tabBbscttCrisisMng").getSelectedTabItem().id;
    
    if (tab == 1) {
        var vnRowIdx = util.Grid.getIndex(app, "grdList4");
        var num = util.DataSet.getValue(app, "dsBoardList4", vnRowIdx, "NUM");
        
        if (num == 1) {
            var data = app.lookup("dsBoardList4").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/chttmng/inqChacttDetail";
            var detailTitle = "채팅내역 상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
        //아웃리치 상세    
    } else if (tab == 2) {
        var vnRowIdx = util.Grid.getIndex(app, "grdList6");
        var num = util.DataSet.getValue(app, "dsBoardList6", vnRowIdx, "NUM");
        
        if (num == 1) {
            var data = app.lookup("dsBoardList6").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/bbsout/bbsoutDetail2";
            var detailTitle = "아웃리치게시판 상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
        
        // 비밀상세    
    } else if (tab == 3) {
        var vnRowIdx = util.Grid.getIndex(app, "grdList1");
        var num = util.DataSet.getValue(app, "dsBoardList1", vnRowIdx, "NUM");
        if (num == 1) {
            var data = app.lookup("dsBoardList1").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/medscsnntabrd/bbscttDetail2";
            var detailTitle = "비밀게시판 상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
        
        //솔로봇상세    
    } else if (tab == 4) {
        var vnRowIdx = util.Grid.getIndex(app, "grdList5");
        var num = util.DataSet.getValue(app, "dsBoardList5", vnRowIdx, "NUM");
        if (num == 1) {
            var data = app.lookup("dsBoardList5").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/medscsnntabrd/bbssolDetail2";
            var detailTitle = "솔로봇상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
        // 네이버상세    
    } else if (tab == 5) {
        var vnRowIdx = util.Grid.getIndex(app, "grdList3");
        var num = util.DataSet.getValue(app, "dsBoardList3", vnRowIdx, "NUM");
        if (num == 1) {
            var data = app.lookup("dsBoardList3").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/bbsnav/bbsnavDetail2";
            var detailTitle = "네이버게시판 상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
        
    } else if (tab == 6) { // 오픈채팅
        var vnRowIdx = util.Grid.getIndex(app, "grdList7");
        var num = util.DataSet.getValue(app, "dsBoardList7", vnRowIdx, "NUM");
        if (num == 1) {
            var data = app.lookup("dsBoardList7").getRow(vnRowIdx).getRowData();
            var detailUrl = "app/couns/constt/bbsnav/bbsnavDetail2";
            var detailTitle = "오픈채팅게시판 상세";
            util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                if (typeof pcEmb.isFloated == "function") {
                    pcEmb.ready(function() {
                        if (pcEmb.hasAppMethod("setDtlData")) {
                            pcEmb.callAppMethod("setDtlData", "READ", data);
                        }
                    })
                } else {
                    if (pcEmb.hasAppMethod("setDtlData")) {
                        pcEmb.callAppMethod("setDtlData", "READ", data);
                    }
                }
            });
        }
    }
}