/************************************************
 * @파일명 : tlcmtChgReqstd_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 3. 오전 10:53:13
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
            app.lookup('opt13').value = 
                dsList.getColumnData('CNSLTNT_NM')[0] +" ("+dsList.getColumnData('APLCNT_ID')[0]+")";
            
            util.Control.redraw(app, "grpData"); //grid는 제외.
        }
    });
}
 
/**
 * 데이터 저장 서브미션 호출
 */
function doSave(param){
//    var dsList = app.lookup("dsList");
//    var pData = dsList.getRowDataRanged(0)[0]; 
//    dsList.build(pData);
//    dsList.insertRowData(0, true, pData);

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
     // 아웃풋 등 필수 입력항목들의 validation을 체크 함.(그리드 제외)
    console.log(param);
    if(param == "subUpdate"){
        
        var arrCtrlIds = [
    	    	'txa1'
    		,	'dti1'
    		,	'ipbZipno2'
    		,	'searchinputAddr2'
    		,	'ipbAddrDetail2'
    		,	'rdb1'
        ];
        for(var i in arrCtrlIds){
        	var ctrlVal = util.Control.getValue(app, arrCtrlIds[i]);
        	if(ctrlVal == undefined || ctrlVal == null) continue;
        	
        	// ctrlVal.trim() == '' ▶ 큰 의미는 없는거 같다.
        	if(ctrlVal.trim()==''){
        		var noInputId = arrCtrlIds[i];
        		util.Msg.alert(app, "입력하지 않은 항목이 있습니다.", null, function(){
        			app.lookup(noInputId).focus();
        		}, '항목 미입력');
        		return;
        	}
        }
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, param+"", function(pbSuccess){
        if(pbSuccess){
            app.close({type : "subUpdDel"});
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    var voInitValue = app.getHost().initValue;
    var vcGrp = app.lookup("grp");
    var vcGrpLayout = vcGrp.getLayout();
    var vcDmSearch = app.lookup("dmSearch");
    var vcDsList = app.lookup("dsList");
    
    if(voInitValue.type == "READ"){
        var selectedRowData = voInitValue.selectedRowData;
        vcDmSearch.setValue("INDEX_SN", selectedRowData.INDEX_SN);
        
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                util.Submit.send(app, "subList", function(pbSuccess){
                    if(pbSuccess){
                        var vsAprvCd = vcDsList.getRowData(0).APRV_STTS_SE_CD;
                        if(vsAprvCd == '3'){
                            vcGrpLayout.setRowVisible(8, true);
                        } else {
                            vcGrpLayout.setRowVisible(8, false);
                        }
                        
                        vcGrp.redraw();
                        
                        doList();
                         
                    }
                });
            }
        });
        
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
    } else {
        
    }
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
}




/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
	var searchinputAddr2 = e.control;
	util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr2");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail2");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno2");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            searchinputAddr2.focusNext();
            //var cmb4 = app.lookup("cmb6");
            //var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
//            for (var i=0; i < cmb4Items.length; i++) {
//                if ((tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() == cmb4Items[i].label.trim()) {
//                    cmb4.value = cmb4Items[i].value;
//                    break;
//                }
//            }
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr2Clear(e){
    var searchinputAddr2 = e.control;
    
    var vcEftvnsCol = [
        "ipbZipno2"
        , "searchinputAddr2"
        , "ipbAddrDetail2"
    ];
    
    for(var i in vcEftvnsCol) {
        app.lookup(vcEftvnsCol[i]).clear();
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    var vcGrp = app.lookup("grp");
    var vcGrpLayout = vcGrp.getLayout();
    var vcDsList = app.lookup("dsList");
    var vcRdbValue = app.lookup("rdb1").value;
    console.log(vcRdbValue);
    
    if(vcRdbValue == "3"){
        vcGrpLayout.setRowVisible(8, true);
    } else {
        vcDsList.setValue(0, "RJCT_CS_CN", null);
        vcGrpLayout.setRowVisible(8, false);
    }
    rdb1.focusNext();
}

/*
 * value-change 발생시 다음 컨트롤로 focus 이동 function
 * @작성자 : Jung.Won.Je
 * @작성일 : 2022. 9. 5
 */
function onCtrlValueChange(e){
    var vsCtrl = e.control;
    
    console.log(vsCtrl);
    console.log(vsCtrl.value);
    console.log(vsCtrl.id);
    
    /*
     * ※ 주의사항 : 특정 Control 또는 UDC의 경우 action을 취했어도 값을 value에 set을 
     *               안하는 경우 value값이 undefined 또는 "" 나오는 경우가 있다.
     *               이런 경우에는 set한 값을 불러 올 수 있는 Method를 찾아야한다. 
     */
                   
    if(vsCtrl.value != null || vsCtrl.value != "" || vsCtrl.value != undefined) {
        vsCtrl.focusNext();
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 데이터셋의 변경 유무 Check
    var _isModified = app.lookup("dsList").isModified();
    console.log(_isModified);
    
    if(_isModified){
        
        console.log("rdb1 : ",app.lookup("rdb1").value );
        if ( app.lookup("rdb1").value == 3 ) {
            if ( app.lookup("ipb5").value == "" ) {
                util.Msg.alert(app, "반려사유를 확인하세요.", null, function(){
                    app.lookup("ipb5").focus();
                });
                return false;
            }
        } else {
            
        }
  
        util.Msg.confirm(app, "내용을 수정하시겠습니까?", null, function(){
            doSave('subUpdate');
        }, function(){
          
        }, '수정 확인');
    
    } else {
        util.Msg.alert(app, "INF-M006");
    }
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
    
    app.lookup("dsList").revert();
    onRdb1SelectionChange(e);
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
	var btnRevise = e.control;


	util.Control.setReadOnly(app, false, "grpData");
	util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
	util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
	app.lookup("txa1").focus();
	
    app.lookup("dsList").commit();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
	var btnDelete = e.control;
	util.Msg.confirm(app, "내용을 삭제하시겠습니까?", null, function(){
		doSave('subDelete');
	}, function(){
		
	}, '삭제 확인');
	
	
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
    
    app.close({type : "btnClose"});
}

/*
 * "출력" 버튼(btnReport)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReportClick(e){
    var btnReport = e.control;
    
    var vsDsList = app.lookup("dsList").getRowData(0);
    console.log(app.lookup("dsList").getRowData(0));
    
    var voDmRenu = app.lookup("dmRenu");
//    voDmRenu.setValue("NM_DECPT", );
    // 15 : 사유서     16 : 기자재수령확인        17 : 재택근무지 변경 신청서
    voDmRenu.setValue("INDEX_SN", app.lookup("dmSearch").getValue("INDEX_SN"));
    voDmRenu.setValue("CRTF_SE_CD", "17");
    voDmRenu.setValue("NM_DECPT", vsDsList.CNSLTNT_NM);
    voDmRenu.setValue("FLNM_ENCPT", vsDsList.CNSLTNT_NM);
    voDmRenu.setValue("TRPR_TELNO", vsDsList.MBL_TELNO_ENCPT);
    voDmRenu.setValue("OFFCS_PIC_NO", vsDsList.ENFSN_NO);
    
    var initValue = voDmRenu.getDatas();
    console.log("initValue", initValue);
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
        
    }, initValue);
}
