/************************************************
 * @파일명 : mentorMenteeMatching.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 13. 오후 4:56:38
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
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ");
            app.lookup("cmb5").focus();
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    if (psType == "READ") {
        app.lookup("grd1").setRadioColumnEnabledForAllRows(false);
        app.lookup("grd2").setCheckColumnEnabledForAllRows(false);
        app.lookup("grd3").setCheckColumnEnabledForAllRows(false);
        util.Control.setReadOnly(app, true, ["grd1", "grd2", "grd3"]);
        util.Control.setEnable(app, false, ["btn1", "btn2"]);
        util.Control.setVisible(app, true, ["btn6"]);
        util.Control.setVisible(app, false, ["btn5", "btn8"]);
    } else {
        app.lookup("grd1").setRadioColumnEnabledForAllRows(true);
        app.lookup("grd2").setCheckColumnEnabledForAllRows(true);
        app.lookup("grd3").setCheckColumnEnabledForAllRows(true);
        util.Control.setReadOnly(app, false, ["grd1", "grd2", "grd3"]);
        util.Control.setEnable(app, true, ["btn1", "btn2"]);
        util.Control.setVisible(app, false, ["btn6"]);
        util.Control.setVisible(app, true, ["btn5", "btn8"]);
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
    //     화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            onBtnSearchClear(e);
            
            setDtlCrud("READ");
        }
    });
}

/*
 * "추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    var dsList = app.lookup("dsList");
    var dsMentor = app.lookup("dsMentor");
    var dsMentee = app.lookup("dsMentee");
    var mentorSelIndex = app.lookup("grd1").getRadioSelection();
    var menteeSelIndices = app.lookup("grd2").getCheckRowIndices();
    var menteeList = dsList.getColumnData("MENTEE_NO");
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    if (mentorSelIndex == -1) {
        util.Msg.alert(app, "WRN-M001", "멘토 ");
        return false;
    }
    if (menteeSelIndices.length == 0) {
        util.Msg.alert(app, "WRN-M001", "멘티 ");
        return false;
    }
    
    menteeSelIndices.forEach(function(each) {
        
        var addMentee = dsMentee.getRowData(each);
        var addMentor = dsMentor.getRowData(mentorSelIndex);
        if (menteeList.includes(addMentee["MENTEE_NO"]))
            return false;
        dsList.insertRowData(0, false, addMentee);
        dsList.updateRow(0, addMentor);
    });
    
    app.lookup("grd1").removeRadioSelection();
    app.lookup("grd2").clearAllCheck();
}

/*
 * "삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    var addListCheckedIndex = app.lookup("grd3").getCheckRowIndices().reverse();
    
    if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "삭제 권한이 없습니다.");
        return;
    }
    
    if (addListCheckedIndex.length == 0) {
        util.Msg.alert(app, "INF-M007");
    }
    addListCheckedIndex.forEach(function(each) {
        app.lookup("dsList").deleteRow(each);
    });
}

/*
 * "저장" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grd3", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd3")) return false;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
    }, function() {}, "저장확인");
}

/*
 * "수정" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    
    var cmbBizYr = app.lookup("cmb5");
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    var cmbSrvcExcn = app.lookup("cmb6");
    if (cmbSrvcExcn.getItemCount() == 2)
        cmbSrvcExcn.selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb5").focus();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "취소" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    app.lookup("dsList").revert();
    app.lookup("grd1").removeRadioSelection();
    app.lookup("grd2").clearAllCheck();
    app.lookup("grd3").clearAllCheck();
    setDtlCrud("READ");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb6 = app.lookup("cmb6")
    
    if (cmb6.getItemCount() == 2)
        cmb6.selectItem(1);
    else
        cmb6.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    
    var cmb5 = app.lookup("cmb5");
    var cmb6 = e.control;
    var dsSrvcExcnBiz = cmb6.dataSet;
    
    cmb5.selectItemByValue(dsSrvcExcnBiz.getValue(cmb6.getSelectedDataSetIndices(), "BIZ_YR"), false);
}