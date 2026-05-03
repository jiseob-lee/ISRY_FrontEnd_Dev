/************************************************
 * @파일명 : atendComplPreconList.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2023. 6. 26. 오후 5:22:48
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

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
            if (pbIsSave)
                doList("save");
                setCrud("READ");
            break;
        case 2:
            grpFltBtns.visible = false;
            setCrud("READ");
            break;
    }
}
exports.selectMdiItem = selectMdiItem;


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            util.Control.redraw(app, "grpData");
        }
    });
    
}


/**
 * 데이터 저장
 */
function doSave(){
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
            setCrud("READ");
        }
    });
}


/**
 * 데이터 전달
 */
function setDtlType(psType){
    
    var vcEmbDtl = app.lookup("embApp");
    var voDsList = app.lookup("dsList");
    var voDmSearch = app.lookup("dmSearch");
    var voDmParam = app.lookup("dmParam");

	var vnRowIdx = util.Grid.getIndex(app, "grdList");
	voDmParam.build(voDsList.getRowData(vnRowIdx));
    
    
    vcEmbDtl.ready(function(){
    	var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
    	
    	if (voEmbApp.hasAppMethod("setDtlData")){
    		voEmbApp.callAppMethod("setDtlData", psType, voDmParam.getDatas());
    	}
    })
    
    
    selectMdiItem(2);
}


/**
 * CRUD 구성
 */
function setCrud(psType){
    
    if(psType == "READ") {
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, "btnRevise");
        util.Control.setReadOnly(app, true, "grpData");
        
    } else if (psType == "UPDATE"){
        util.Control.setVisible(app, false, ["btnRevise"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setReadOnly(app, false, "grpData");

    }
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if(pbSuccess){
            onComBtnSearchClear();
        }
    });
    setCrud("READ");
//    doList();
}


/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    selectMdiItem(2)
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(e){
    
    var cmbExcnBiz = app.lookup("cmb6");
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
    
    if (cmbExcnBiz.getItemCount() == 2)
        cmbExcnBiz.selectItem(1);
    else if (!cmbExcnBiz.getItemByValue(cmbExcnBiz.value))
        cmbExcnBiz.selectItem(0);
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    util.DataMap.reset(app, "dmSearch");
    util.Control.reset(app, "grpSearch");
    
    var cmbBizYr = app.lookup("cmb8");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    if (app.lookup("cmb6").getItemCount() == 2)
        app.lookup("cmb6").selectItem(1);
    app.lookup("cmnDaterangePicker").startDate = moment().year();
//    app.lookup("cmnDaterangePicker").startDate = moment().subtract(1, 'months').format("YYYYMMDD");
    
    app.lookup("cmb8").focus();
    app.lookup("dmSearch").clear;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    
    doList();
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e){
    var grdList = e.control;

    setDtlType();
}


/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    app.lookup("grdList").selectRows(0);
    setCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    doList();
    setCrud("READ");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var dsList = app.lookup("dsList");
    var grdList = app.lookup("grdList");
    app.lookup("dmParam").setValue("USER_ID", util.Auth.getUserInfo(app, "USER_ID"));
    
    doSave();
}

/*
 * 콤보 박스에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onCmb5ItemClick(e){
    var cmb5 = e.control;
    var dsList = app.lookup("dsList");
    var grdList = app.lookup("grdList");
    
    for(var idx = 0; idx < dsList.getRowCount()-1; idx++){
        var subStr = Number(dsList.getValue(idx, "ATEND_RATE").substring(0, 5));
        
        if (Object.is(subStr, NaN)){
            dsList.setValue(idx, "ATEND_RATE", "-");
        } else {
            dsList.setValue(idx, "ATEND_RATE", subStr);
        }
        
        if (dsList.getValue(idx, "FNSH_SE_CD") == "Y" && grdList.getSelectedRowIndex() == idx){
            if (dsList.getValue(idx, "ATEND_RATE") < Number(70) && dsList.getValue(idx, "ATEND_RATE") != "-"){
                util.Msg.alert(app, "해당 대상자의 출석률이 70% 미만입니다.");
                break;
            }else if(dsList.getValue(idx, "ATEND_RATE") == "-"){
                util.Msg.alert(app, "해당 대상자에 등록된 출석 현황이 없습니다.");
                break;
            }
        }
    }
    
}
