/************************************************
 * @파일명 : vacAprvMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 27. 오후 4:46:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 7, Kim MyeongHee] 디자인
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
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
            
            var dsList = app.lookup('dsList');
            app.lookup('optAplcnt').value =
                dsList.getColumnData('APLCNT_NM')[0] +
                " (" + dsList.getColumnData('APLCNT_ID')[0] + ")";
            
            //grpVacAprMng
            
            if (dsList.getColumnData('APRV_STTS_SE_CD') != 3) { //반려
                app.lookup('grpVacAprMng').getLayout().setRowVisible(8, false);
            }
            
            util.Control.redraw(app, "grpData"); //grid는 제외.
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(param){
    
    var dsList = app.lookup("dsList");
    var pData = dsList.getRowDataRanged(0)[0];
    
    dsList.build(pData);
    dsList.insertRowData(0, true, pData);
    
    // 저장 서브미션 호출
    if (param == 'update') {
        util.Submit.send(app, "subUpdate", function(pbSuccess) {
            if (pbSuccess) {
                //doList("save");
                app.close();
            }
        });
        
    } else if (param == 'delete') {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //doList("save");
                app.close();
            }
        });
        
    }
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
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			var voInitValue = app.getHostProperty("initValue");
    
	    	if(voInitValue.selectedRowData){
		     	var selectedRowData = voInitValue.selectedRowData;
		     	app.lookup('dmSearch').setValue('COPA_INDEX_SN',selectedRowData.COPA_INDEX_SN);
		     	app.lookup('dmSearch').setValue('CONSTT_ID_NM',selectedRowData.APLCNT_ID);
		     	
				doList();
		     }
			
		}
	});
	 
	util.Control.setReadOnly(app, true, ["grpData"]); 
	util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlRestore"]);

}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePickerVcatnYmdRangeValueChange(e){
	var cmnDaterangePickerVcatnYmd = e.control;
	//alert(e.userData['endDate']-e.userData['startDate']);
	
	var diffVal = DateUtil.getDiffDay(e.userData['startDate'], e.userData['endDate']);

	
	app.lookup('dsList').setValue(0, 'VAC_PERIOD', diffVal+1);
	app.lookup('optVcatnDayCnt').redraw();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbAprvSttsSeCdSelectionChange(e){
	var rdbAprvSttsSeCd = e.control;
	
	var dsList = app.lookup("dsList");
	var aprvCd = dsList.getValue(0, 'APRV_STTS_SE_CD');
	var vcGrpLayout = app.lookup("grpVacAprMng").getLayout();
	
	if(aprvCd != 3){ // 반려(3)
		vcGrpLayout.setRowVisible(8, false);
	}else{
		vcGrpLayout.setRowVisible(8, true);
	}
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e){
    
    var btnSave = e.control; 
    var _isModified_ = app.lookup("dsList").isModified();
    
    if ( !_isModified_ ) {
        
        util.Msg.alert(app, "INF-M006");
        
    } else {
          
        if ( _isModified_ ) {
            
            if ( app.lookup("rdbAprvSttsSeCd").value == 3 ) {
                        
                if ( app.lookup("ipbRjctCsCn").value == "" ) {
                            
                    util.Msg.alert(app, "반려사유를 확인하세요.", null, function(){
                        
                        app.lookup("ipbRjctCsCn").focus();
                        
                    });
                    return false;
                            
                }
                        
            } 
            
        }    
         
        util.Msg.confirm(app, "휴가 관련 내용을 수정하시겠습니까?", null, function(){
            
            doSave('update');   
            
        }, function(){//취소
        
        }, '휴가 변경 확인');
         
    }  
    
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e){
    
    var btnDtlRevise = e.control;
     
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete"]);
    util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlRestore"]);
    
    app.lookup("ipbVcatnCsCn").focus();
     
    app.lookup("dsList").commit();   
}

/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(e){
    var btnDtlDelete = e.control;
    
    util.Msg.confirm(app, '휴가 관련 내용을 삭제하시겠습니까?', null, function(){
        //확인 버튼 클릭 시
        doSave('delete');
        
    }, function(){
        //취소 버튼 클릭 시
        return;
    }, '휴가 삭제 확인');
}

/*
 * "취소" 버튼(btnDtlRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlRestoreClick(e){
    
    var btnRestore = e.control;
    
    var dsList = app.lookup("dsList");
    var vcAprvOriginVal =  dsList.getOriginalValue(0, "APRV_STTS_SE_CD");
    var vcGrpLayout = app.lookup("grpVacAprMng").getLayout();
    
    // 2023.06.20 추가
    if (vcAprvOriginVal != "3") {
        vcGrpLayout.setRowVisible(8, false);
    }
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlDelete"]);
    util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlRestore"]);
    
    dsList.revert();
} 

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
}
