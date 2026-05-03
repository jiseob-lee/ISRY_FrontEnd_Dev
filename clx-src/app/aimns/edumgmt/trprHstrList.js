/************************************************
 * @파일명 : trprMdstrmFailrList.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 7. 11. 오후 4:45:13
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
        app.lookup("cmb1").focus();
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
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
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
}
exports.selectMdiItem = selectMdiItem;

function setDtlType(psType) {
    
    var vcEmbDtl = app.lookup("embApp");
    var voDsList = app.lookup("dsList");
    var voDmParam = app.lookup("dmParam");
    
    voDmParam.clear();
    
    if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        voDmParam.build(voDsList.getRowData(vnRowIdx));
    }
    
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmParam.getDatas());
        }
    });
    
    selectMdiItem(2);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    onComBtnSearch1Clear(e);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    util.DataMap.reset(app, "dmSearch");
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb1").selectItem(0);
    app.lookup("ipb1").focus();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    if (ValueUtil.isNull(app.lookup("ipb1").value)) {
        util.Msg.alert(app, "검색조건을 입력해주세요.");
        return false;
    }
    doList();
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
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onGrpSearchKeydown(e) {
    var grpSearch = e.control;
    
    if (e.keyCode == cpr.events.KeyCode.ENTER) {
        doList();
    }
}