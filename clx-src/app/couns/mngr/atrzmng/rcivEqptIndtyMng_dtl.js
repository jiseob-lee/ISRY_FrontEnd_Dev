/************************************************
 * @파일명 : rcivEqptIndtyMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 3. 오전 9:47:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 6. 2, Kim.Myeong.Hee] 디자인 수정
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
function doList( psStatus ){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function( pbSuccess ){
        
        if( pbSuccess ) {
            
            if( psStatus == "save" ){
                
                util.Msg.notify(app, "INF-M005");//갱신된 데이터가 조회되었습니다.
                
            } else {
                
                util.Msg.notify(app, "INF-M001");//조회되었습니다.
                
            }
            
//            app.lookup("cmnMultifileUpload1").getFiles();
            app.lookup("cmnmultifileuploadweb1").getFiles();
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
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, 'grpId')) return false;
    // 아웃풋 등 필수 입력항목들의 validation을 체크 함.(그리드 제외)
    var arrCtrlIds = [
	    	'ipbEqpmntSn'
		,	'dtiChgYmd'
		,	'dtiRecptYmd'
		,	'searchinputAddr2'
		,	'ipbAddrDetail2'
		,	'cbgEqpmntItemNm'
    ];
    for(var i in arrCtrlIds){
        
    	var ctrlVal = util.Control.getValue(app, arrCtrlIds[i]);
    	
    	if(ctrlVal.trim()==''){
    		var noInputId = arrCtrlIds[i];
    		util.Msg.alert(app, "입력하지 않은 항목이 있습니다.", null, function(){
    			app.lookup(noInputId).focus();
    		}, '항목 미입력');
    		return;
    	}
    	
    }   
       
    // 저장 서브미션 호출
    util.Submit.send(app, param+"", function(pbSuccess){
        
        if(pbSuccess){
            
            util.Control.setReadOnly(app, true, ["grpData", "grp1"]);
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); 
//            util.Control.setEnable(app, false, ["cmnMultifileUpload1"]);
            
            if ( param == "subDelete" ) {
                
                app.close();
                
            }
            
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
    
	util.Submit.send(app, "subOnload", function(pbSuccess){
	    
		if(pbSuccess){
		    
			app.lookup('grp').redraw();
			var voInitValue = app.getHostProperty("initValue");
			
			if(voInitValue.selectedRowData){
			    
				var selectedRowData = voInitValue.selectedRowData;
				app.lookup('dmSearch').setValue('INDEX_SN',selectedRowData.INDEX_SN);
				//app.lookup('dmSearch').setValue('CNSLTNT_ID',selectedRowData.CNSLTNT_ID);
				doList();
				
			}
			
		}
		
	});
	
	util.Control.setReadOnly(app, true, ["grpData", "grp1"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
//	util.Control.setEnable(app, false, ["cmnMultifileUpload1"]);
	
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
   
    var btnSave = e.control;
//    var vcfld = app.lookup("cmnMultifileUpload1");//첨부파일
    var vcfld = app.lookup("cmnmultifileuploadweb1");//첨부파일
    var _isModified_ = app.lookup("dsList").isModified();
    var _isVcfld_ = vcfld.isFileModified();
    
    if ( !_isModified_ && !_isVcfld_ ) {
        
        util.Msg.alert(app, "INF-M006");//변경된 내역이 없습니다.
        
    } else {
        
        util.Msg.confirm(app, "내용을 수정하시겠습니까?", null, function() {
            
            if ( _isVcfld_ ) { 
                
                vcfld.send(function() {
                
                    doSave('subUpdate');
                    
                });
            
            } else {
                
                doSave('subUpdate');
                
            }
                
        }, function(){
              
        }, '수정 확인'); 
        
    }
    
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
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, ["grpData"]);
    util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
//    util.Control.setEnable(app, false, ["cmnMultifileUpload1"]);
    
    app.lookup("dsList").revert();
     
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    
    var btnRevise = e.control;
    util.Control.setReadOnly(app, false, ["grpData"]);
    util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
//    util.Control.setEnable(app, true, ["cmnMultifileUpload1"]);
    app.lookup("ipbEqpmntSn").focus();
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
 * "출력" 버튼(btnReport)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReportClick(e){
    
    var btnReport = e.control;
    
    var vsDsList = app.lookup("dsList").getRowData(0);
    var dsFileList = app.lookup("dsFileList");
    var voDmRenu = app.lookup("dmRenu");
    var profile = util.Auth.getUserInfo(app, "PROFILE"); // 서버 PROFILE
    
    var domain = "";
    
    switch (profile) {
        case "local": // 로컬호스트
            domain = "http://localhost:8880/ISRY_BackEnd";
            break;
        case "dev2": // 개발서버 : 톰캣, JBoss
            if (location.href.indexOf("/ISRY_BackEnd") > -1) {
                domain = "http://10.33.2.59:8880";
            } else {
                domain = "http://10.33.2.59";
            }
            break;
        case "real1": // 행정망 운영
            domain = "https://gov.youthsafety.go.kr";
            break;
        case "real2": // 인터넷망 운영 
            domain = "https://gov.youthsafety.go.kr";
            break;
        case "pre": // 인터넷망 스테이징 운영 
            domain = "https://pre.youthsafety.go.kr";
            break;
        default:
            break;
    }
    
    dsFileList.build(app.lookup("cmnmultifileuploadweb1").getAllFileDataInfo());
    
    dsFileList.getRowDataRanged().forEach(function(each, idx){
    	voDmRenu.setValue("EQUIP_ATCMFL" + (idx + 1), domain + "/upfile/" + each.STRG_COURS_NM.split("\\").join("/") + each.STRG_FILE_NM);
    	console.log("EQUIP_ATCMFL" + (idx + 1) + " ::: " + voDmRenu.getValue("EQUIP_ATCMFL" + (idx + 1)));
    });
    
    // 15 : 사유서     16 : 기자재수령확인        17 : 재택근무지 변경 신청서
    voDmRenu.setValue("INDEX_SN", app.lookup("dmSearch").getValue("INDEX_SN"));
    voDmRenu.setValue("CRTF_SE_CD", "16");
    voDmRenu.setValue("NM_DECPT", vsDsList.FLNM_ENCPT);
    voDmRenu.setValue("FLNM_ENCPT", vsDsList.FLNM_ENCPT);
    voDmRenu.setValue("TRPR_TELNO", vsDsList.MBL_TELNO_ENCPT);
    voDmRenu.setValue("FILE_INFO", vsDsList.FILE_INFO);
    voDmRenu.setValue("OFFCS_PIC_NO", vsDsList.ENFSN_NO);
    
    var initValue = voDmRenu.getDatas();
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
        
    }, initValue);
    
}
