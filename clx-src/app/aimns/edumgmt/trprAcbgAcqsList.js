/************************************************
 * @파일명 : trprAcbgAcqsList.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 6. 30. 오후 5:33:35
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
            app.lookup("dsList").setSort("PVSN_RESRCE_NM, TRPR_NM");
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
    
    if (psType == "READ") {
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        
        voDmParam.setValue("TRPR_INFO_NO", voDsList.getValue(vnRowIdx, "TRPR_INFO_NO"));
        voDmParam.setValue("CASE_MNG_NO", voDsList.getValue(vnRowIdx, "CASE_MNG_NO"));
        voDmParam.setValue("CASE_MNG_ODRNO", voDsList.getValue(vnRowIdx, "CASE_MNG_ODRNO"));
        voDmParam.setValue("RESRCE_NO", voDsList.getValue(vnRowIdx, "RESRCE_NO"));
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
    var cmb1 = app.lookup("cmb1");
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onComBtnSearch1Clear2(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var cmb1 = app.lookup("cmb1").value
    if (cmb1 == '') {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear2(e) {
    var comBtnSearch1 = e.control;
    var cmbBizYr = app.lookup("cmb1");
    
    util.DataMap.reset(app, "dmSearch");
    
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    app.lookup("ipbTrprNm").clear();
    
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb1").focus();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    setDtlType("READ");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    var cmb3 = app.lookup("cmb3");
    
    setCmbInstFilter();
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.findItem({
            value: cmb3.value
        }))
        cmb3.selectItem(0);
}

function setCmbInstFilter() {
    var cmb1 = app.lookup("cmb1").value;
    var voDsOperInst = app.lookup("dsInst");
    if (cmb1 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var filter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb1 || cmb1 == '')
                    filter = true;
            }
            
            if (filter)
                
                row.setValue("FILTER", 'Y');
            else
                row.setValue("FILTER", 'N');
        });
    }
    
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
    if (cmb2.getItemCount() != 1) {
        cmb2.addItem(new cpr.controls.Item("전체", ""));
    }
    cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
}