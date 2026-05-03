/************************************************
 * @파일명 : ofwkUpcsdClng_btn.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 25. 오후 2:00:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	


function doList(psStatus){
	
    util.Submit.send(app, "subList", function(pbSuccess){
//    	console.log('dsList',util.DataSet.getValue(app, "dsList", 0, "USER_NM"));
    	if(pbSuccess){
    		app.lookup('cmnsinglefileupload').getFiles();
    		if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
				app.lookup('grpData').redraw();
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
                if ( app.lookup("dsList").getValue(0, "FLAG_YN") == 'Y') {
                    app.lookup("grpData").readOnly = false;
                    app.lookup("btn3").enabled = true;
                }else{
                    app.lookup("grpData").readOnly = true;
                    app.lookup("btn3").enabled = false;
                }
				
				app.lookup('grpData').redraw();
			}
			
			if (app.lookup("dsList").getValue(0, "APRV_STTS_SE_CD") == '5') {
			    app.lookup("grp").getLayout().setRowVisible(6, true);
			}
			
    	}
		//app.lookup('grpData').redraw();
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
//            doList("save");
        }
        app.close();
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
        var selectedRowData = voInitValue.selectedRowData;
     	app.lookup('dmSearch').setValue('CNSLTNT_ID',selectedRowData.CNSLTNT_ID) ;
     	app.lookup('dmSearch').setValue('UNOF_YMD',selectedRowData.UNOF_YMD) ;
     	//alert(selectedRowData.CNSLTNT_ID);
     	util.Submit.send(app, "subOnload", function(pbSuccess){
	        if(pbSuccess){
	            doList();
	        }
    	});
		
      
//        util.Control.redraw(app, "grpData");
    }
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e){
	var btnDtlSave = e.control;
	doSave();
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e){
	var btnDtlClose = e.control;
	app.close();
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
    console.log("DDDD......onBtn3Click.....");  
    
    var _isModified = app.lookup("dsList").isModified();
    var vcAprvCmbVal = app.lookup("cmb1").value;

    if(_isModified) {
        
        if (vcAprvCmbVal == "5") {
            if (!util.validate(app, "ipb2")) return false;
        }
        
        util.Msg.confirm(app,  "저장하시겠습니까 ?", null, function() {

            var vcFileUpload = app.lookup('cmnsinglefileupload');
            vcFileUpload.send(doSave);
        
        });
        
    } else {
        util.Msg.alert(app, "INF-M006");
        return false;
    }

}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    
    var vcGrp = app.lookup("grp").getLayout();
    var cmbGetVal = cmb1.value;
    console.log(cmbGetVal);
    
    if (cmbGetVal == "5") {
       vcGrp.setRowVisible(6, true); 
    } else {
        vcGrp.setRowVisible(6, false);
    }
    
}
