/************************************************
 * @파일명 : cnnctChatDscsnReqstd_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 3. 7. 오후 5:23:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 9, Kim MyeongHee] 디자인 수정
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
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
        	//console.log(app.lookup("dsTableInterview").getRowDataRanged())
        	app.lookup("dsTableInterview").setSort("CONSTT_ID");
        	app.lookup("dsTableCharBefore").setSort("CONSTT_ID");
        	app.lookup("dsTableChatAfter").setSort("CONSTT_ID");
        	
        	var vsCntchtDetail = app.lookup("dsDetail");
        	var vaTrprMblTelno = util.Validator.phoneFormatter(vsCntchtDetail.getValue(0, "TRPR_MBL_TELNO"), 1);
        	app.lookup("opt25").value = vaTrprMblTelno;
        	
        	var vaAplcntCttpcTelno = util.Validator.phoneFormatter(vsCntchtDetail.getValue(0, "APLCNT_CTTPC_TELNO"), 1);
            app.lookup("opt32").value = vaAplcntCttpcTelno;
            
            var vaAgtMblTelno = util.Validator.phoneFormatter(vsCntchtDetail.getValue(0, "AGT_MBL_TELNO"), 1);
            app.lookup("opt38").value = vaAgtMblTelno;
        	
        	app.lookup("cmnsinglefileupload2").getFiles();
        	
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                util.Control.redraw(app, "grpData"); //grid는 제외.
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            var consttId = util.DataSet.getValue(app, 'dsDetail', 0, 'CONSTT_ID');
//            alert("cccccc : "+consttId);
            app.lookup('dmComboCouns').setValue('CONSTT_ID', consttId);
            app.lookup("cmnsinglefileupload2").getFiles();
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    console.log('doSave ');
    console.log('selectedComboItems  : ',app.lookup('cmb1').getSelection());
    
    var dsList = app.lookup("dsDetail");    
    var pData = dsList.getRowDataRanged(0)[0]; 
    dsList.build(pData);
    dsList.insertRowData(0, true, pData); 
    
//    var consttId = util.DataSet.getValue(app, 'dsDetail', 0, 'CONSTT_ID');
//    console.log('dmComboCouns 111::::::::::' + consttId);
//    console.log('dmComboCouns 222::::::::::' + app.lookup('dmComboCouns').getValue("CONSTT_ID"));
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
//            util.Msg.notify(app, "INF-M001");
            app.close();
        }
    });
}

/**
 * 데이터 삭제 서브미션 호출
 */
function doDelete(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDel", function(pbSuccess){
        if(pbSuccess){
//            doList("Delete");
            app.close();
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue.selectedRowData){
    	
    	util.Submit.send(app, "subOnload", function(pbSuccess){
    		if(pbSuccess){
    			//할당 가능한 상담자 리스트를 콤보박스에 뿌려주기 성공!!
    		}
    	});
    	var selectedRowData = voInitValue.selectedRowData;
    	app.lookup('dmSearch').setValue('INDEX_SN',selectedRowData.INDEX_SN) ;
    	app.lookup('dmSearch').setValue('INDEX_SN_150',selectedRowData.INDEX_SN_150) ;
    	
    	doList();
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
         */
        util.Control.redraw(app, "grpData"); //grid는 제외.
    }
}

/*
 * "닫기" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
	var btnList = e.control;
	
	app.close(true); // 인자값에 리턴 value를 넣어 줌.
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 확인 버튼 클릭 시
 */
function onBtn1Click(e){
	var btn1 = e.control;
//	if (app.lookup("cmb1").value.length == 0) {
//	    util.Msg.alert(app, "상담자할당 내역을 확인히세요.");
//	    return false;
//	}
    var vcConsttCmb = app.lookup("cmb1");
    
    
    
    console.log(vcConsttCmb.value);
    
    if (vcConsttCmb.value == "") {
        
        util.Msg.alert(app, "상담자를 선택해주세요.", null, function(){
            
            vcConsttCmb.focus();
            
        }, "안내");
        return false;
        
    } else {
        
    } 
    console.log('dmComboCouns 111::::::::::' + app.lookup("cmb1").getSelectedIndices());

	var vcFile = app.lookup('cmnsinglefileupload2');
	
	vcFile.send(function(){
        doSave();
        
    });
	
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제 버튼 클릭 시
 */
function onBtnDeleteClick(e){
	var btnDelete = e.control;
    util.Msg.confirm(app, "CRM-M002", null, function() {
        doDelete();
    });

}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	app.close();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
	var cmb1 = e.control;
	console.log(app.lookup('dmComboCouns').getValue('CONSTT_ID'));
}


