/************************************************
 * @파일명 : stmtOfRsMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 28. 오후 2:12:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - [2022. 6. 2, Kim.Myeong.Hee] 디자인 수정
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
function doList( psStatus ) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function( pbSuccess ) {
        
        if( pbSuccess ) {
            
            if( psStatus == "save" ){
               
                util.Msg.notify(app, "INF-M005");//갱신된 데이터가 조회되었습니다.
                
            } else {
                
                util.Msg.notify(app, "INF-M001");//조회되었습니다.
                
            }
            
            var dsList = app.lookup('dsList');//서명첨부파일이 존재하면 서명사진 로드
            var vcGrp1Layout = app.lookup("grp1").getLayout();
            
            if (dsList.getColumnData("SGNNG_ATFINO") != null && dsList.getColumnData("SGNNG_ATFINO") != "") {
                app.lookup("cmnsinglefileuploadweb1").getFiles();
                console.log("첨부파일 있다");
                vcGrp1Layout.setRowVisible(0, false);
                vcGrp1Layout.setRowVisible(1, true);
                vcGrp1Layout.setRowVisible(2, false);
            } else {
                console.log("첨부파일 없다");
                vcGrp1Layout.setRowVisible(0, true);
                vcGrp1Layout.setRowVisible(1, false);
                vcGrp1Layout.setRowVisible(2, false);
            }
            
            if( dsList.getColumnData('APRV_STTS_SE_CD') != 3 ) {
            
            	app.lookup('grp').getLayout().setRowVisible(7, false);
            	
            } else {
                
                app.lookup('grp').getLayout().setRowVisible(7, true);
                
            }
            
            app.lookup('cmnsinglefileupload2').getFiles();   
            util.Control.redraw(app, "grpData"); //grid는 제외.
            
        }
        
        app.lookup("grpData").redraw();
        
    });
    
    
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(param){
 
//var dsList = app.lookup("dsList");
//var pData = dsList.getRowDataRanged(0)[0]; 
//dsList.build(pData);
//dsList.insertRowData(0, true, pData);
    
//데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//alert(dsList.getValue(0, 'ATFINO'));
//그리드 내 컬럼 유효성 체크
//if (!util.validate(app, "grp")) return false;

    util.Submit.send(app, param+"", function(pbSuccess){
        
        if(pbSuccess){
             
            util.Control.setReadOnly(app, true, ["grpData"]);
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); 
                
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
        
    });
 
    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue.selectedRowData){
        
     	var selectedRowData = voInitValue.selectedRowData;
     	app.lookup('dmSearch').setValue('STOFRE_SN',selectedRowData.STOFRE_SN);
     	doList();
     	
     }
        
    util.Control.setReadOnly(app, true, ["grpData"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
     
}  
 

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    
    var btnSave = e.control;
    var vcfld = app.lookup("cmnsinglefileupload2");//첨부파일
    var _isModified_ = app.lookup("dsList").isModified();
    var _isVcfld_ = vcfld.isFileModified();
    
    if ( !_isModified_ && !_isVcfld_ ) {
        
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
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
    
    app.lookup("dsList").revert();
    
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
    
    app.lookup("ipbStofreTtlNm").focus();
    app.lookup("dsList").commit();
    
}
 
/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){
        
        doSave('subDelete');
        
    }, function(){//취소
        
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
    
    app.close();
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbAprvSttsSeCdSelectionChange(e){
    
	var rdbAprvSttsSeCd = e.control;
	var aprvCd = app.lookup('dsList').getValue(0, 'APRV_STTS_SE_CD');

	if ( aprvCd != 3 ){ 
	
		app.lookup('grp').getLayout().setRowVisible(7, false);
		
	} else { 
	    
		app.lookup('grp').getLayout().setRowVisible(7, true);
		
	}
	
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb1FileChange(e){
    var cmnsinglefileuploadweb1 = e.control;
    
    var vaNewFile = cmnsinglefileuploadweb1.getFileList();
    app.lookup("cmnimageviewer1").addViewImage(vaNewFile);
}

/*
 * "출력" 버튼(btnReport)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReportClick(e){
    var btnReport = e.control;
    
    var vsDsList = app.lookup("dsList").getRowData(0);
    var voDmRenu = app.lookup("dmRenu");
    // 15 : 사유서     16 : 기자재수령확인        17 : 재택근무지 변경 신청서
    voDmRenu.setValue("STOFRESN", app.lookup("dmSearch").getValue("STOFRE_SN"));
    voDmRenu.setValue("CRTF_SE_CD", "15");
    voDmRenu.setValue("NM_DECPT", vsDsList.FLNM_ENCPT);
    voDmRenu.setValue("FLNM_ENCPT", vsDsList.FLNM_ENCPT);
    voDmRenu.setValue("TRPR_TELNO", vsDsList.MBL_TELNO_ENCPT);
    voDmRenu.setValue("FILE_INFO", vsDsList.FILE_INFO);
    voDmRenu.setValue("OFFCS_PIC_NO", vsDsList.ENFSN_NO);
    
    var initValue = voDmRenu.getDatas();
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
        
    }, initValue);
    
}
