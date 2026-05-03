/************************************************
 * @파일명 : operRptList_.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 6. 2. 오후 3:02:43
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subGrdList", function(pbSuccess) {
        app.lookup("cmb1").focus();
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
 * 데이터 저장 서브미션 호출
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    switch (pnItemId) {
        case 1:
            grpFltBtns.visible = true;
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
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var voDmSearch = app.lookup("dmSearchParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "CREATE") { // 신규
        voDmDtlParam.build(voDmSearch.getDatas());
    } else if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        voDmDtlParam.build(voDsList.getRowData(vnRowIdx));
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb1 = app.lookup("cmb1").value;
    var cmb2 = app.lookup("cmb6").value;
    var voDsOperInst = app.lookup("dsOperInst");
    
    voDsOperInst.forEachOfUnfilteredRows(function(row) {
        var yrFilter = false;
        var noFilter = false;
        var bizYrArr = row.getValue("BIZ_YR").split('|');
        var srvcExcnBizNoArr = row.getValue("SRVC_EXCN_BIZ_NO").split('|');
        
        for (var idx = 1; idx < bizYrArr.length; idx++) {
            var bizYr = bizYrArr[idx];
            if (bizYr == cmb1)
                yrFilter = true;
        }
        
        for (var idx = 1; idx < srvcExcnBizNoArr.length; idx++) {
            var srvcExcnBizNo = srvcExcnBizNoArr[idx];
            if (srvcExcnBizNo == cmb2 || cmb2 == '')
                noFilter = true;
        }
        
        if (yrFilter && noFilter)
            row.setValue("FILTER", 'Y');
        else
            row.setValue("FILTER", 'N');
    });
    
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            onBtnSearchClear(e);
        }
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
 * "추가" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnAdd2 = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    setDtlType("CREATE");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    var cmbExcnBiz = app.lookup("cmb6");
    var cmbResrce = app.lookup("cmb2");
    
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

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    
    util.DataMap.reset(app, "dmSearchParam");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, 'months').format("YYYYMMDD");
    
    app.lookup("cmb1").focus();
    
    app.lookup("dsList").clear();
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    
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
function onCmb3SelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
    
    setCmbInstFilter();
}