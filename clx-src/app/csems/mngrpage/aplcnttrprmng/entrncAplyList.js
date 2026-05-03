/************************************************
 * @파일명 : aplyTrprList.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 9. 13. 오후 5:05:33
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var paraCn = null;
var searchRowData = null;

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
            searchRowData = app.lookup("dmSearch").getDatas();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("cmb1").focus();
        }
    });
}

/**
 * 신청접수심사진행상태 수정
 * @param param - 저장할 상태값
 */
function doPrgrsSttsUpdate(param) {
    app.lookup("grdList").getCheckRowIndices().forEach(function(idx) {
        app.lookup("dsList").setRowState(idx, cpr.data.tabledata.RowState.UPDATED);
    });
    
    //파라미터 설정
    app.lookup("subPrgrsSttsUpdate").setParameters("param", param);
    
    //저장 서브미션 호출
    util.Submit.send(app, "subPrgrsSttsUpdate", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("dmSearch").build(searchRowData);
            doList("save");
        }
    });
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    switch (pnItemId) {
        case 1:
            grpFltBtns.visible = true;
            app.lookup("dmSearch").build(searchRowData);
            if (pbIsSave)
                doList("save");
            break;
        case 2:
            grpFltBtns.visible = false;
            break;
    }
    
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    var vcEmbDtl = app.lookup("embApp");
    var grdList = app.lookup("grdList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    // 상세전달 파라미터 등록
    if (psType == "CREATE") {
        // 신규등록
    } else if (psType == "READ") {
        // 상세조회
        voDmDtlParam.build(grdList.getSelectedRow().getRowData());
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 상세 탭 이동
    selectMdiItem(2);
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    var grdList = app.lookup("grdList");
    
    var rowData = new Array();
    
    grdList.getCheckRowIndices().forEach(function(Idx) {
        rowData.push(grdList.getDataRow(Idx).getRowData());
    });
    
    var initValue = rowData;
    util.Dialog.open(app, "app/csemd/mngrpage/aplcnttrprmng/ntcnChrctrSndng", "알림문자발송", 660, 660, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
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
    var dsEduInstCmb = app.lookup("dsEduInstCmb");
    var dsAplyRctpSrngSeCd = app.lookup("dsAplyRctpSrngSeCd");
    
    paraCn = app.getAppProperty("PARA_CN");
    
    // 입소신청/접수에 따른 화면 구성
    if (paraCn == 1) {
        // 입소신청                
        util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11"]);
    } else if (paraCn == 2) {
        // 입소접수
        setSearchFormLayout()
        util.Control.setVisible(app, false, ["grp14"]);
        util.Control.setVisible(app, false, ["btn12", "btn13"]);
    }
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            // 조회조건 콤보데이터 초기값 및 필터 설정
            //            if (dsEduInstCmb.getRowCount() != 1) {
            //                dsEduInstCmb.insertRowData(0, false, {
            //                    "INST_NM": "전체",
            //                    "INST_NO": ''
            //                });
            //            }
            if (paraCn == 1) {
                // 입소신청
                dsAplyRctpSrngSeCd.setFilter("CMMNS_CD_VALUE == '01' || CMMNS_CD_VALUE == '04'");
            } else if (paraCn == 2) {
                // 입소접수
                dsAplyRctpSrngSeCd.setFilter("CMMNS_CD_VALUE >= '04'");
                app.lookup("dsAplyRctpSrngPrgrsSttsSeCd").setFilter("CMMNS_CD_VALUE != '0402' && CMMNS_CD_VALUE != '0403'");
            }
            
            onBtnResetClick(e);
        }
    });
}

// 입소신청용 검색조건 레이아웃 설정
function setSearchFormLayout() {
    var grpSearch = app.lookup("grpSearch");
    var comBtnSearch1 = app.lookup("comBtnSearch1");
    
    grpSearch.getLayout().setRowVisible(2, true);
    
    grpSearch.replaceConstraint(comBtnSearch1, {
        "colIndex": 1,
        "rowIndex": 2
    });
    
    // 조회조건 접기기능 사용시 height를 재정의합니다.
    app.lookup("appheader").originSearchtRctHeight = 105;
    
    // setRowVisible에 의해 재정의된 height에 따라 렌더링이 완료된 후 높이를 재정의 합니다.
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        app.getRootAppInstance().callAppMethod("doFillLayoutHeigth", app.lookup("grpMst"));
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    
    dmSearch.setValue("PARA_CN", paraCn);
    
    if (app.lookup("dsEduInstCmb").getRowCount() == 1)
        app.lookup("cmb1").selectItem(1);
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, 'year').format("YYYYMMDD");
    if (paraCn == 1) {
        // 입소신청
        app.lookup("cmb2").selectItemByValue('01');
        app.lookup("cmb3").selectItemByValue('0102');
    } else if (paraCn == 2) {
        // 입소접수
        app.lookup("cmb2").selectItemByValue('04');
        app.lookup("cmb3").selectItemByValue('0401');
    }
    var cmbBizYr = app.lookup("cmb4");
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb1").focus();
}

/*
 * "알림문자발송" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    openDetailPopup();
}

/*
 * "접수 승인" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag1 = false;
    var flag2 = false;
    var msg = "";
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD") != '0102') {
            flag1 = true;
            msg = '신청 제출이 아닌 항목이 있습니다.\n체크된 항목을 확인하세요.';
            return false;
        }
        
    });
    
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "PAPERS_SBMSN_YN") == '' || voDsList.getValue(each, "PAPERS_SBMSN_YN") == null) {
            flag2 = true;
            msg = '서류제출여부 미확인 건이 있습니다. 계속 진행 하시겠습니까?';
            return false;
        }
        
    });
    
    if (flag1) {
        util.Msg.alert(app, msg);
        return false;
    }
    
    if (flag2) {
        util.Msg.confirm(app, msg, null, function() {
            doPrgrsSttsUpdate("0401");
        });
        return;
    }
    
    util.Msg.confirm(app, "접수 승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        doPrgrsSttsUpdate("0401");
    }, function() {}, "확인");
    
}

/*
 * "접수 미승인" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag = false;
    var msg = "";
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD") != '0102') {
            flag = true;
            msg = '신청 제출이 아닌 항목이 있습니다.\n체크된 항목을 확인하세요.';
            return false;
        }
    });
    
    if (flag) {
        util.Msg.alert(app, msg);
        return false;
    }
    
    util.Msg.confirm(app, "접수 미승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        util.Submit.addParameter(app, "subPrgrsSttsUpdate", "CASE_TRPR_NOAP_CS_SE_CD", "10");
        doPrgrsSttsUpdate("0402");
    }, function() {}, "확인");
    
}

/*
 * "최종 선정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag = false;
    
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD").substr(0, 2) == '06') {
            flag = true;
        }
    });
    if (flag) {
        util.Msg.alert(app, "진행단계가 최종인 대상자가 있습니다.\n체크된 항목을 확인하세요.");
        return false;
    }
    
    util.Msg.confirm(app, "최종 선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        util.Submit.addParameter(app, "subPrgrsSttsUpdate", "CASE_MNG_SE_CD", "02");
        doPrgrsSttsUpdate("0604");
    }, function() {}, "확인");
}

/*
 * "선정 예비자" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag = false;
    
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD").substr(0, 2) == '06') {
            flag = true;
        }
    });
    if (flag) {
        util.Msg.alert(app, "진행단계가 최종인 대상자가 있습니다.\n체크된 항목을 확인하세요.");
        return false;
    }
    
    util.Msg.confirm(app, "선정 예비자를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        util.Submit.addParameter(app, "subPrgrsSttsUpdate", "CASE_TRPR_NOAP_CS_SE_CD", "19");
        doPrgrsSttsUpdate("0603");
    }, function() {}, "확인");
}

/*
 * "최종 미선정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag = false;
    
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD").substr(0, 2) == '06') {
            flag = true;
        }
    });
    if (flag) {
        util.Msg.alert(app, "진행단계가 최종인 대상자가 있습니다.\n체크된 항목을 확인하세요.");
        return false;
    }
    
    util.Msg.confirm(app, "미선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        util.Submit.addParameter(app, "subPrgrsSttsUpdate", "CASE_TRPR_NOAP_CS_SE_CD", "14");
        doPrgrsSttsUpdate("0601");
    }, function() {}, "확인");
}

/*
 * "결정 보류" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e) {
    var chkIdxs = app.lookup("grdList").getCheckRowIndices();
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(chkIdxs)) {
        util.Msg.alert(app, "선택된 항목이 없습니다.");
        return false;
    }
    
    var voDsList = app.lookup("dsList");
    var flag = false;
    
    chkIdxs.forEach(function(each) {
        if (voDsList.getValue(each, "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD").substr(0, 2) == '06') {
            flag = true;
        }
    });
    if (flag) {
        util.Msg.alert(app, "진행단계가 최종인 대상자가 있습니다.\n체크된 항목을 확인하세요.");
        return false;
    }
    
    util.Msg.confirm(app, "결정 보류를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        util.Submit.addParameter(app, "subPrgrsSttsUpdate", "CASE_TRPR_NOAP_CS_SE_CD", "15");
        doPrgrsSttsUpdate("0602");
    }, function() {}, "확인");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb3 = app.lookup("cmb3")
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb5 = app.lookup("cmb5")
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else if (!cmb5.getItemByValue(cmb5.value))
        cmb5.selectItem(0);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    setDtlType("READ");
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb5 = app.lookup("cmb5")
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else if (!cmb5.getItemByValue(cmb5.value))
        cmb5.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb5 = e.control;
    var cmb1 = app.lookup("cmb1");
    var cmb4 = app.lookup("cmb4");
    
    cmb1.selectItemByValue(cmb5.getSelectionFirst().row.getValue("INST_NO"), false);
    cmb4.selectItemByValue(cmb5.getSelectionFirst().row.getValue("BIZ_YR"), false);
}