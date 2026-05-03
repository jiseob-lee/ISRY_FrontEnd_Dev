/************************************************
 * @파일명 : ITGCMS_SC_103_04.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 10. 오후 1:21:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 디자인 : lee.sangtek
 * - 디자인 : Kim.MyeongHee 2022-07-21
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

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
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	// if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	// if (!util.validate(app, "grdId")) return false;
    var grd = app.lookup("grd1");
    
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if(!ValueUtil.isNull(returnValue)){
            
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
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue = app.getHostProperty("initValue");
	var dmSrvyDtl = app.lookup("dmSrvyDtl");
	dmSrvyDtl.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
	dmSrvyDtl.setValue("QUSTNB_TMPT_MNG_NO" ,initValue["QUSTNB_TMPT_MNG_NO"]);
//	// 화면 구성시 필요한 데이터 조회
	
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			doList();
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    doSave();
}

/*
 * "영역추가" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var hostApp = app.getHostAppInstance();
    var vcCtrl  = app.getAppProperty("grid"); //타겟 컨트롤
    var vsFocusColumn = app.getAppProperty("focusColumnName"); //포커스 컬럼
    
    var event = new cpr.events.CUIEvent("insert");
    
    var vbStatus = false;
    if(vcCtrl == null || app.getAppProperty("ignoreDefaultNewAction") === true){
        //디폴트 행추가 Action 무시하는 경우는 이벤트만 발생시킴
        vbStatus = app.dispatchEvent(event);
    }else{
        var voRow = null;
        //신규 행추가 전에 체크할 로직이 있는지 체크
        var vbSuccess = app.dispatchEvent(new cpr.events.CUIEvent("beforeInsert"));
        if(!vbSuccess) return;
        
        //그리드인 경우
        if(vcCtrl instanceof cpr.controls.Grid){
            //1-1.신규 행 추가
            voRow = util.Grid.insertRow(hostApp, vcCtrl.id, vsFocusColumn);
        //프리폼인 경우
        }else{
            
            if(app.getAppProperty("enableMultiForm") === true){
                // 신규 행 추가
                voRow = util.FreeForm.insertRow(hostApp, vcCtrl.id, vsFocusColumn);
            }else{
                // 변경사항 체크                  
                if(util.FreeForm.isModified(hostApp, vcCtrl.id, "CRM", chkFreeForm)) return false;
                
                chkFreeForm();              
            }
        }
        event.row = voRow ? voRow : null;
        event.rowIndex = voRow ? voRow.getIndex() : -1;
        
        vbStatus = app.dispatchEvent(event);
    }
    if(vbStatus){
        var commonEvent = new cpr.events.CUIEvent("commonEvent");
        commonEvent.status = "insert";
        app.dispatchEvent(commonEvent); 
    }
}

/*
 * "위로" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn4 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
    var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    
    if (prevRow != null) {
        var newRowData = row.getRowData();
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + selectedRows.length + i);
        }
        
        ds.commit();
        
        grd.selectRows([prevIdx]);
    }
}

function prevRowIndexSameLevel(ds, rowIndex) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex < 1 ? 0 : rowIndex - 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    //console.log("findRows2", findRows);
    
    var prevIdx = rowIndex;
    
    for (var i = 0; i < findRows.length; i++) {
        if (rowIndex > findRows[i].getIndex()) {
            prevIdx = findRows[i].getIndex();
        } else {
            if (i == 0) {
                return -1;
            } else if (findRows[i - 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                return -1;
            } else {
                return prevIdx;
            }
        }
    }
    
    return -1;
}

function nextRowIndexSameLevel(ds, rowIndex, small) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex + 1 >= rowCount ? rowCount : rowIndex + 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    console.log("findRows1", findRows);
    
    if (findRows[findRows.length - 1].getIndex() == rowIndex) {
        return ds.getRowCount();
    }
    
    var nextIdx = rowIndex;
    
    for (var i = findRows.length - 1; i >= 0; i--) {
        if (rowIndex < findRows[i].getIndex()) {
            nextIdx = findRows[i].getIndex();
        } else {
            if (rowIndex == nextIdx) {
                return ds.getRowCount();
            } else {
                if (small != "small" && findRows[i + 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                    return ds.getRowCount();
                } else {
                    return nextIdx;
                }
            }
        }
    }
    
    return ds.getRowCount();
}

/*
 * "아래로" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn5 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
    var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
    
    if (nextRow != null) {
        var newRowData = row.getRowData();
        
        if (nextIdx == ds.getRowCount()) {
            return;
        }
        
        for (var i = rowIndex; i < nextIdx; i++) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + i);
        }
        
        ds.commit();
        grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
    }
}
