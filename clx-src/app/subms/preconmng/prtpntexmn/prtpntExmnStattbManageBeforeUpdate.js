/************************************************
 * @파일명 : participantCheckingList.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 3. 10. 오전 9:20:25
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
            setVisibleColumn();
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("grpData").redraw();
            
            app.lookup("dti1").focus();
        }
    });
}

/**
 * 조회된 데이터에 따른 그리드 컬럼 visible 처리
 */
function setVisibleColumn() {
    var cmb1 = app.lookup("cmb1")
    
    var vsCmbVal = cmb1.value;
    
    var vcGrdList = app.lookup("grdList");
    
    var vaRows = app.lookup("dsSemstr").findAllRow("SRVC_EXCN_BIZ_NO == '" + vsCmbVal + "'");
    
    //연도와 서비스 실행사업에 따른 참여학기 변경 시 전체 검색 할 경우를 위한 구문 20230607 이승재
    //    if (ValueUtil.isNull(vsCmbVal)) {
    //        vcGrdList.resetGrid();
    //        return false;
    //    }
    
    //검색하는 년월에 따라 0년 참여학기로 변경
    vcGrdList.header.getColumnByColIndex(16, 6)[0].text = app.lookup("dti1").year + "년 참여학기";
    vcGrdList.header.getColumnByColIndex(22, 2)[0].text = "[" + app.lookup("dti1").year + "년 수료여부]";
    vcGrdList.header.getColumnByColIndex(24, 1)[0].text = "[" + app.lookup("dti1").year + "년 수료여부]";
    
    //연도와 서비스 실행사업에 따른 참여학기 변경 -> 20230607 전체 표현에 따른 주석처리 - 이승재
    //    for (var i = 16; i <= 21; i++) {
    //        vcGrdList.header.getColumnByColIndex(i, 1).forEach(function(each) {
    //            each.visible = false;
    //        });
    //    }
    //    
    //    if (vaRows) {
    //        vaRows.forEach(function(row) {
    //            var vsSemstrSeCd = row.getValue("SEMSTR_SE_CD");
    //            
    //            vcGrdList.detail.getCellIndices().forEach(function(cellIdx) {
    //                
    //                var vcChildCtrl = vcGrdList.detail.getControl(cellIdx);
    //                if (vcChildCtrl) {
    //                    if (vcChildCtrl.getUserAttrNames().indexOf("SEMSTR_SE_CD") != -1) {
    //                        var vsAttrSemstrSecd = vcChildCtrl.userAttr("SEMSTR_SE_CD");
    //                        
    //                        if (vsSemstrSeCd == vsAttrSemstrSecd) {
    //                            vcGrdList.header.getColumnByColIndex(cellIdx, 1).forEach(function(each) {
    //                                each.visible = true;
    //                            });
    //                        }
    //                    };
    //                }
    //                
    //            });
    //            
    //        });
    //    }
}

/**
 * 데이터 저장
 */
function doSave() {
    
    var fiseFnshYnNullCheck = app.lookup("cmb5");
    var seseFnshYnNullCheck = app.lookup("cmb6");
    var beffatTrlInspYnNullCheck = app.lookup("cmb11");
    var aftfctTrlInspYnNullCheck = app.lookup("cmb12");
    var certiAcqsFirstaYnNullCheck = app.lookup("cmb15");
    var certiAcqsSecondYnNullCheck = app.lookup("cmb16");
    var certiAcqsThirdYnNullCheck = app.lookup("cmb17");
    
    if (!util.Grid.isModified(app, "grdList", "MSG")) {
        // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
        return false;
    } else if (!util.validate(app, "grp1")) {
        // 그리드 내 컬럼 유효성 체크
        return false;
    } else {
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                app.lookup("btn4").visible = true;
                app.lookup("btn3").visible = false;
                app.lookup("btn6").visible = false;
                app.lookup("grdList").readOnly = true;
                
                doList("save");
            }
        });
    }
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmbBizYr = app.lookup("dti1").value.substr(0, 4);
    var cmbExcnBiz = app.lookup("cmb7").value;
    var voDsOperInst = app.lookup("dsOperInst");
    
    voDsOperInst.forEachOfUnfilteredRows(function(row) {
        var yrFilter = false;
        var noFilter = false;
        var bizYrArr = row.getValue("BIZ_YR").split('|');
        var srvcExcnBizNoArr = row.getValue("SRVC_EXCN_BIZ_NO").split('|');
        
        for (var idx = 1; idx < bizYrArr.length; idx++) {
            var bizYr = bizYrArr[idx];
            if (bizYr == cmbBizYr)
                yrFilter = true;
        }
        
        for (var idx = 1; idx < srvcExcnBizNoArr.length; idx++) {
            var srvcExcnBizNo = srvcExcnBizNoArr[idx];
            if (srvcExcnBizNo == cmbExcnBiz || cmbExcnBiz == '')
                noFilter = true;
        }
        
        if (yrFilter && noFilter)
            row.setValue("FILTER", 'Y');
        else
            row.setValue("FILTER", 'N');
    });
    
    var cmbInst = app.lookup("cmb2");
    
    if (cmbInst.getItemCount() == 2)
        cmbInst.selectItem(1);
    else if (!cmbInst.getItemByValue(cmbInst.value))
        cmbInst.selectItem(0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onComBtnSearchClear(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearchParam");
    
    app.lookup("dti1").value = moment().format("YYYYMM");
    if (app.lookup("cmb1").getItemCount() == 2)
        app.lookup("cmb1").selectItem(1);
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch2(e) {
    var comBtnSearch = e.control;
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    app.lookup("btn4").visible = false;
    app.lookup("btn3").visible = true;
    app.lookup("btn6").visible = true;
    app.lookup("grdList").readOnly = false;
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    doSave();
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    
    app.lookup("btn4").visible = true;
    app.lookup("btn3").visible = false;
    app.lookup("btn6").visible = false;
    app.lookup("grdList").readOnly = true;
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e) {
    var cmbExcnBiz = app.lookup("cmb7");
    var cmbResrce = app.lookup("cmb1");
    
    if (e.oldValue.substr(0, 4) != e.newValue.substr(0, 4)) {
        if (cmbResrce.getItemCount() == 2)
            cmbResrce.selectItem(1);
        else if (!cmbResrce.getItemByValue(cmbResrce.value))
            cmbResrce.selectItem(0);
        
        setCmbInstFilter();
        
        if (cmbExcnBiz.getItemCount() == 2)
            cmbExcnBiz.selectItem(1);
        else if (!cmbExcnBiz.getItemByValue(cmbExcnBiz.value))
            cmbExcnBiz.selectItem(0);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmbResrce = app.lookup("cmb1");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange2(e) {
    var cmbResrce = app.lookup("cmb1");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
    
    setCmbInstFilter();
}