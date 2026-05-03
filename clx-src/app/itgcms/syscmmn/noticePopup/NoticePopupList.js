/************************************************
 * @파일명 : NoticePopupList.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 9. 5. 오후 10:58:34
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	util.Grid.setFindRowCondition(app, "grdList", null);

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess) {
		if (pbSuccess) {
			
			setFromToDate();
			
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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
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
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			setFromToDate();
		}
	});
	
}

function setFromToDate() {
	var dsList = app.lookup("dsList");
	for (var i=0; i < dsList.getRowCount(); i++) {
		dsList.setValue(i, "FROM_DATE", dsList.getValue(i, "PSTG_PRD_BGNG_DT").substr(0, 8));
		dsList.setValue(i, "TO_DATE", dsList.getValue(i, "PSTG_PRD_END_DT").substr(0, 8));
	}
	dsList.commit();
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
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e){
	var comBtnGrid1 = e.control;
	
	util.Submit.send(app, "subGetSeq", function(pbSuccess) {
		if (pbSuccess) {
			
			var dmSeq = app.lookup("dmSeq");
			var seq = dmSeq.getValue("seq");
			
		    var dsList = app.lookup("dsList");
		    var row = dsList.insertRow(0, false);
		    var rowData = {
		        POPUP_NO : seq,
		        PSTG_STTS_YN : 'Y'
		    };
		    
		    row.setRowData(rowData);
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid1Save(e){
	var comBtnGrid1 = e.control;
	
	var dsList = app.lookup("dsList");
    var cnt = dsList.getConditionalRowCount("POPUP_NM == ''");
    if (cnt > 0) {
        util.Msg.alert(app, "팝업명을 입력해주시기 바랍니다.");
        return;
    }
    
    var rows = dsList.getRowDataRanged();
    
    if (rows != null) {
        //console.log("len", rows.length);
        
        for (var i=0; i < rows.length; i++) {
            
            if (!ValueUtil.isNull(rows[i]["FROM_DATE"]) && !ValueUtil.isNull(rows[i]["TO_DATE"])) {
            
                if (rows[i]["TO_DATE"] < rows[i]["FROM_DATE"]) {
                    
                    //console.log("POPUP_NM", rows[i]["POPUP_NM"]);
                    //console.log("FROM_DATE", rows[i]["FROM_DATE"]);
                    //console.log("TO_DATE", rows[i]["TO_DATE"]);
                    
                    util.Msg.alert(app, "'" + rows[i]["POPUP_NM"] + "' 팝업에서\n게시 시작일은 종료일보다 클 수 없습니다.");
                    return;
                }
            }
        }
    }
    
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			util.Msg.alert(app, "저장되었습니다.", null, function(){
				 doList("save");
			 });
		}
	});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
	var comBtnSearch1 = e.control;
	
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
	doList();
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
	var dti2 = e.control;
	
	var dsList = app.lookup("dsList");
	var grdList = app.lookup("grdList");
	
	var value = dsList.getValue(grdList.getSelectedRowIndex(), "FROM_DATE") + "0000";
	
	dsList.setValue(grdList.getSelectedRowIndex(), "PSTG_PRD_BGNG_DT", value);
	
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti3ValueChange(e){
	var dti3 = e.control;
	
	//console.log("dti3", dti3.value);
	
	var dsList = app.lookup("dsList");
	var grdList = app.lookup("grdList");
	
	var value = dsList.getValue(grdList.getSelectedRowIndex(), "TO_DATE") + "2355";
	//var value = dti3.value + "2355";
	
	dsList.setValue(grdList.getSelectedRowIndex(), "PSTG_PRD_END_DT", value);
	
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
	var comBtnSearch1 = e.control;
	
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["grpSearch2", "comPageIndex1"]);
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
	var comPageIndex1 = e.control;
	doList();
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e){
    var comBtnGrid1 = e.control;
    var grdList = app.lookup("grdList");
    grdList.deleteRow(grdList.getSelectedRowIndex());
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore(e){
    var comBtnGrid1 = e.control;
    var grdList = app.lookup("grdList");
    grdList.revertData();
}

/*
 * "조회" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var grdList = app.lookup("grdList");
    
    if (grdList.getSelectedRowIndex() == -1) {
        util.Msg.alert(app, "행을 선택해주시기 바랍니다.");
        return;
    }
    
    var voRowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var initValue = {
        rowData : voRowData
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupDetail", "알림 팝업 상세", 1040, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        
        doList();
        
    }, initValue);
}

/*
 * "팝업 작성" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    util.Submit.send(app, "subGetSeq", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmSeq = app.lookup("dmSeq");
            var seq = dmSeq.getValue("seq");
            
            var dsList = app.lookup("dsList");
            var row = dsList.insertRow(0, false);
            var rowData = {
                POPUP_NO : seq,
                PSTG_STTS_YN : 'Y'
            };
            
            row.setRowData(rowData);
            
            
            
            var grdList = app.lookup("grdList");
            
            var voRowData = grdList.getDataRow(0).getRowData();
            var initValue = {
                rowData : voRowData
            }
            
            
            util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupDetail", "알림 팝업 상세", 1040, 760, function(/*cpr.events.CUIEvent*/ e){
                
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
                
                doList();
                
            }, initValue);
        }
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var grdList = app.lookup("grdList");
    var voRowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var initValue = {
        rowData : voRowData
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupDetail", "알림 팝업 상세", 1080, 752, function(/*cpr.events.CUIEvent*/ e){
        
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
        
        doList();
        
    }, initValue);
    
}
