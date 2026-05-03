/************************************************
 * @파일명 : workChgMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 26. 오전 11:26:16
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
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            var dsList = app.lookup('dsList');
            app.lookup("dmSearch").setValue("PRCS_STTS_SE_CD_PARAM", dsList.getValue(0, "APRV_STTS_SE_CD"));
            app.lookup('optReq').value = 
            	dsList.getColumnData('CHG_REQUES_NM')[0] +" ("+dsList.getColumnData('CHG_DMND_ID')[0]+")";
            
            app.lookup('optDmndEx').value =
            		dsList.getColumnData('CHG_DMND_WORK_YMD')[0].toString().substring(0, 4)
                +   "-"
                +   dsList.getColumnData('CHG_DMND_WORK_YMD')[0].toString().substring(4, 6)
                +   "-"
                +   dsList.getColumnData('CHG_DMND_WORK_YMD')[0].toString().substring(6, 8)
                +   " " + dsList.getColumnData('CHG_DMND_WORK_HR_CN')[0]
            	+	" - " + dsList.getColumnData('CHG_REQUES_NM')[0]
            	+	"("+dsList.getColumnData('CHG_DMND_ID')[0]+")";
            app.lookup('optTrgtEx').value =
                    dsList.getColumnData('CHG_TRGT_WORK_YMD')[0].toString().substring(0, 4)
                +   "-"
                +   dsList.getColumnData('CHG_TRGT_WORK_YMD')[0].toString().substring(4, 6)
                +   "-"
                +   dsList.getColumnData('CHG_TRGT_WORK_YMD')[0].toString().substring(6, 8)
            	+	" " + dsList.getColumnData('CHG_TRGT_WORK_HR_CN')[0]
            	+	" - " + dsList.getColumnData('CHG_TRGT_NM')[0]
            	+	"("+dsList.getColumnData('CHG_TRGT_ID')[0]+")";
            //alert(dsList.getColumnData('WORK_YMD_TARGET')[0]);
            //승인후 변경 결과를 보여 줌
            if (dsList.getColumnData('WORK_YMD_TARGET')[0] != "" && dsList.getColumnData('USER_NM_TARGET')[0] != "" && dsList.getColumnData('USER_ID_TARGET')[0] != "" )
                app.lookup('optDmndChgd').value =
                				dsList.getColumnData('WORK_YMD_TARGET')[0]
                	+	" - " + dsList.getColumnData('USER_NM_TARGET')[0]
                	+	"("+dsList.getColumnData('USER_ID_TARGET')[0]+")";
            else app.lookup('optDmndChgd').value = "";
            
            if (dsList.getColumnData('WORK_YMD_DEMAND')[0] != "" && dsList.getColumnData('USER_NM_DEMAND')[0] != "" && dsList.getColumnData('USER_ID_DEMAND')[0] != "" )
                app.lookup('optTrgtChgd').value =
                				dsList.getColumnData('WORK_YMD_DEMAND')[0]
                	+	" - " + dsList.getColumnData('USER_NM_DEMAND')[0]
                	+	"("+dsList.getColumnData('USER_ID_DEMAND')[0]+")";
            else app.lookup('optTrgtChgd').value = "";
            	
            	
//            if(dsList.getColumnData('PRCS_STTS_SE_CD')[0] == '2'){	//승인상태의 경우 변경결과를 보여 준다.
//            	app.lookup('grp5').visible = true;
//            	app.lookup('opt16').visible = true;	
//            }else{
//            	app.lookup('grp5').visible = false;
//            	app.lookup('opt16').visible = false;
//            }
            
            // 승인상태구분코드에 따른 화면 레이아웃 변경
        	var grp = app.lookup('grp').getLayout();
            if(dsList.getColumnData('APRV_STTS_SE_CD')[0] == '3'){
            	//alert('반려');
            	
            	grp.setRowVisible(5, false);
				grp.setRowVisible(6, true);
            }else if (dsList.getColumnData('APRV_STTS_SE_CD')[0] == '2'){
            	//alert('승인');
            	
				grp.setRowVisible(5, true);
				grp.setRowVisible(6, false);
            } else {
                grp.setRowVisible(5, false);
                grp.setRowVisible(6, false);
            }
//            if(dsList.getColumnData('RJCT_CS_CN')[0] == ''){
//            	//반려사유 내용이 없으면 숨김
//            	app.lookup('grp3').visible = false;
//            	app.lookup('opt6').visible = false;
//            }else{
//            	//반려사유 내용이 있으면 보여줌
//            	app.lookup('grp3').visible = true;
//            	app.lookup('opt6').visible = true;
//            }  
            util.Control.redraw(app, "grpData"); //grid는 제외.
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    var dsList = app.lookup("dsList");
    var pData = dsList.getRowDataRanged(0)[0];
    
    dsList.build(pData);
    dsList.insertRowData(0, true, pData);
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
    // 저장 서브미션 호출    
    util.Submit.send(app, "subSave", function(pbSuccess){
    	if(pbSuccess)	{
    	 
    	   app.close({type : "update"});
    	      
    	}
    });
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			var voInitValue = app.getHostProperty("initValue");
    
		    if(voInitValue.selectedRowData){
		     	var selectedRowData = voInitValue.selectedRowData;
		     	app.lookup('dmSearch').setValue('INDEX_SN',selectedRowData.INDEX_SN);
		     	app.lookup('dmSearch').setValue('CNSLTNT_ID',selectedRowData.CNSLTNT_ID);
		     	doList();
		     	
		     }
		}
	});
    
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


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb1ItemClick2(e){
	var rdb1 = e.control;
	
	var radioSelected = app.lookup('rdb1').value;
	
	console.log(app.lookup("dsList").getValue(0, "APRV_STTS_SE_CD"));
	console.log(radioSelected);
	if(radioSelected == "3"){ //승인상태구분코드 값 3( 반려 )
	
//		app.lookup('txa1').value = "";
		app.lookup('grp3').visible = true;
		app.lookup('opt6').visible = true;
		app.lookup('opt13').visible = true;
		app.lookup('txa1').visible = true;
		var grp = app.lookup('grp').getLayout();
		grp.setRowVisible(6, true);
	}else{
		app.lookup('grp3').visible = false;
		app.lookup('opt6').visible = false;
		app.lookup('opt13').visible = false;
		app.lookup('txa1').visible = false;
		var grp = app.lookup('grp').getLayout();
		grp.setRowVisible(6, false);
	}
	
}

/*
 * "상태변경" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 상태변경 버튼
 */
function onBtn1Click(e){
	
	var btn1 = e.control;
	var preAprvSeCd = app.lookup("dsList").getValue(0, "APRV_STTS_SE_CD");
	console.log("변경 전 승인상태구분코드 == " + preAprvSeCd);
	var aprvSeCd = app.lookup("dmSearch").getValue('PRCS_STTS_SE_CD_PARAM');
	console.log("변경 후 승인상태구분코드 == " + aprvSeCd);
	
	if(preAprvSeCd == aprvSeCd){
	    util.Msg.alert(app, "변경된 내역이 없습니다.", null, null, "안내");
	} else {
	    if(Number(aprvSeCd) == 3){ // 사용자(관리자)가 반려 선택 시
            if(app.lookup('txa1').value.trim() != "" && app.lookup('txa1').value != null){
                //반려 처리
                doSave();
            }else{
                util.Msg.alert(app, "반려 사유를 작성해주십시오", null, null, "반려 내용 입력");
            } 
        } else {
            doSave();
        }
	}
	
}
