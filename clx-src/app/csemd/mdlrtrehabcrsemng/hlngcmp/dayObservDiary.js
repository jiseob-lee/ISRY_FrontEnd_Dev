/************************************************
 * @파일명 : dayObservDiary.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 13. 오후 5:42:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userAuth = null;
var dmSearchTmp = null;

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
            dmSearchTmp = app.lookup("dmSearch").getDatas();
            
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
    util.Tab.setSelectedTabItemById(app, "mdi1", pnItemId);
    
    switch (pnItemId) {
        case 1:
            onBtnSearchClear();
            app.lookup("dmSearch").build(dmSearchTmp);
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

function setDtlType(psType) {
    var vcEmbDtl = app.lookup("embapp1");
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var voDmSearch = app.lookup("dmSearch");
    
    if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        voDmDtlParam.build(voDsList.getRowData(vnRowIdx));
    } else if (psType == "CREATE") {
        voDmDtlParam.build(dmSearchTmp);
        voDmDtlParam.setValue("WRTR_NM", voDmSearch.getValue("WRTR_NM"));
        voDmDtlParam.setValue("ENFSN_NO", voDmSearch.getValue("ENFSN_NO"));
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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    var vsGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD").substr(1, 2);
    
    if (vsGroupAuthrtSeCd == 40)
        userAuth = "mentor";
    else
        userAuth = "admin";
    
    if (userInfo["REG_BUTTON_USE_YN"] == "Y")
        util.Control.setVisible(app, true, "btn1");
    else
        util.Control.setVisible(app, false, "btn1");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var cmb4 = app.lookup("cmb4");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            cmb4.enabled = true;
            if (userAuth == 'mentor') {
                cmb4.setFilter("value == '" + util.Auth.getUserInfo(app, "ENFSN_NO") + "'");
                cmb4.enabled = false;
            }
            
            onBtnSearchClear(e);
            
        }
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = e.control;
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    setDtlType("READ");
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    setDtlType("CREATE");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    app.lookup("cmb4").selectItem(0);
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, "months").format('YYYYMMDD');
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb1").focus();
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else
        cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb5 = app.lookup("cmb5");
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else
        cmb5.selectItem(0);
    
    app.lookup("cmb1").selectItemByValue(app.lookup("dsSrvcExcnBizCmb").getValue(app.lookup("cmb2").getSelectedDataSetIndices(), "BIZ_YR"), false);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    var cmb5 = app.lookup("cmb5");
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else
        cmb5.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb4 = e.control;
    var cmb5 = app.lookup("cmb5");
    
    app.lookup("dmSearch").setValue("WRTR_NM", app.lookup("dsMentor").getValue(cmb4.getSelectedDataSetIndices(), "MENTOR_NM"));
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else
        cmb5.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb5 = e.control;
    var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    var dsMentee = app.lookup("dsMentee");
    var idx = cmb5.getSelectedDataSetIndices();
    
    cmb3.selectItemByValue(dsMentee.getValue(idx, "ALTMNT_GROUP_SCLAS_SE_CD"), false);
    cmb2.selectItemByValue(dsMentee.getValue(idx, "SRVC_EXCN_BIZ_NO"), false);
    cmb1.selectItemByValue(app.lookup("dsSrvcExcnBizCmb").getValue(cmb2.getSelectedDataSetIndices(), "BIZ_YR"), false);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}