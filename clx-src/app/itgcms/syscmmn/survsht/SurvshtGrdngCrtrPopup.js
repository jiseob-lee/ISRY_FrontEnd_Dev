/************************************************
 * @파일명 : ITGCMS_SC_103_04.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 10. 오후 1:21:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 디자인 : lee.sangtek
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var newGrdngRelmNo = 0;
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
		    
		    var dsList = app.lookup("dsList");
		    var cnt = 0;
		    var prevTxt = "";
		    var text = "";
		    for (var i=0;i<dsList.getRowCount();i++) {
		        if (i == 0) {
		            prevTxt = dsList.getRow(i).getValue("GRDNG_RELM_SE_NM");
		            dsList.getRow(i).setValue("RELM_SQNCE", cnt);
		        } else {
		            prevTxt = dsList.getRow(i-1).getValue("RELM_SQNCE");
    		        text = dsList.getRow(i).getValue("RELM_SQNCE");
		            if (prevTxt == text) {
		                dsList.getRow(i).setValue("RELM_SQNCE", cnt);
		            } else {
		                cnt++;
		                dsList.getRow(i).setValue("RELM_SQNCE", cnt);
		            }
		        }
		        
		    }
		    dsList.commit();
		    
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
	console.log("1");
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	console.log("2");
	
	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdId")) return false;
	
	console.log("3");
	var dsList = app.lookup("dsList");
	dsList.commit();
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
 * "결과추가" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var dsList = app.lookup("dsList");
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_TMPT_MNG_NO")
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtResultCrtrPopup", "설문지 결과 영역 생성" , 540, 540, function(/*cpr.events.CUIEvent*/ e){
        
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
        if (!ValueUtil.isNull(returnValue)){
            var rtRows = returnValue["rowDatas"];
            var rtResultText = returnValue["resultNm"];
            var rtResultValue = returnValue["resultValue"];
            var grdngNo = ++newGrdngRelmNo;
            console.log("rtReusltValue", rtResultValue);
            console.log("rtReusltText", rtResultText);
            var dataObj = new Object();
            
            var rowData;
            
            for (var i=0;i<rtRows.length;i++) {
                rtRows[i]["RELM_SQNCE"] = grdngNo+"";
                rtRows[i]["RESULT_CRTR_SE_CD"] = rtResultValue;
                rtRows[i]["GRDNG_RELM_SE_NM"] = rtResultText;
                rowData = dsList.addRowData(rtRows[i]);
            }
            var vnRowIdx = rowData.getIndex();
            util.Grid.selectRow(app, "grd1", vnRowIdx, false);
            
            util.Control.redraw(app, "grp1");
        }
               
        dsList.commit();
    }, initValue);  
}

/*
 * "결과삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    // GRDNG_RELM_SE_NM
    // RESULT_CRTR_SE_CD
    // var gridList = app.lookup("grpList");
    var grd = app.lookup("grd1");
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    var arr = [];
    var crtrCd = grd.getRow(rowIndex).getValue("RELM_SQNCE");
    console.log("grd Length", grd.getRowCount());
    for (var i=0;i<grd.getRowCount();i++) {
        if (crtrCd == grd.getRow(i).getValue("RELM_SQNCE")) {
            arr.push(i);
            // grd.deleteRow(i);
        }
    }
    
    console.log("arr Length", arr.length);
    // i = 2 i > 0 i--
    for (var i=arr.length;i>0;i--) {
        console.log("this ", arr[i-1]);
        grd.deleteRow(arr[i-1]);
    }
    app.lookup("dsList").commit();
    
}

/*
 * "영역추가" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var dsList = app.lookup("dsList");
    var grd = app.lookup("grd1");
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"),
        "RELM_SQNCE": dsList.getRow(rowIndex).getValue("RELM_SQNCE"),
        "RESULT_CRTR_SE_CD": dsList.getRow(rowIndex).getValue("RESULT_CRTR_SE_CD"),
        "GRDNG_RELM_SE_NM": dsList.getRow(rowIndex).getValue("GRDNG_RELM_SE_NM")
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtResultCrtrPopup", "설문지 결과 영역 생성" , 540, 540, function(/*cpr.events.CUIEvent*/ e){
        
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
        if (!ValueUtil.isNull(returnValue)){
            var rtRows = returnValue["rowDatas"];  
            
            for(var i=0; i <rtRows.length;i++){
                dsList.insertRowData(rowIndex, true, rtRows[i]);
            }
            
            util.Control.redraw(app, "grp1");
            
//            for (var i=0;i<rtRows.length;i++) {
//                rtRows[i]["RELM_SQNCE"] = grdngNo+"";
//                rtRows[i]["RESULT_CRTR_SE_CD"] = rtResultValue;
//                rtRows[i]["GRDNG_RELM_SE_NM"] = rtResultText;
//                rowData = dsList.addRowData(rtRows[i]);
//            }
//            var vnRowIdx = rowData.getIndex();
//            util.Grid.selectRow(app, "grd1", vnRowIdx, false);
            
            util.Control.redraw(app, "grp1");
        }
               
    }, initValue);
}

/*
 * "영역삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    var grd = app.lookup("grd1");
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    grd.deleteRow(rowIndex);
}

/*
 * "위로" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    console.log("rwCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    if (row.getValue("RELM_SQNCE") != prevRow.getValue("RELM_SQNCE")) {
        return;    
    }
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
    var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    console.log("prevIdx", prevIdx);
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
    /** 
     * @type cpr.controls.Button
     */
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
    
    if (row.getValue("RELM_SQNCE") != nextRow.getValue("RELM_SQNCE")) {
        return;    
    }
    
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

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    var rowCount = ds.getRowCount();
    
    if (rowCount == 0) {
        util.Msg.alert(app, "채점기준을 등록해주세요.");
        return;
    }
    
    doSave();
}
