/************************************************
 * @파일명 : tlcmtChgReqstd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 10. 오후 4:57:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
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
			console.log(app.lookup("dmSearch").getDatas());
			
			var dmSearch = app.lookup("dmSearch");
			
			// 전화번호(휴대전화) → phoneFormatter 설정
			var userMblTelNo = dmSearch.getValue("MBL_TELNO_ENCPT");
			var vcViewTelNo = app.lookup("optViewTelNo");
			
			if (!ValueUtil.isNull(userMblTelNo)) {
			    vcViewTelNo.value = util.Validator.phoneFormatter(userMblTelNo, 1);
			} else {
			    vcViewTelNo.value = "내 정보 수정에서 전화번호를 입력하세요.";
			}

            // cmnsinglefileuploadweb1에 바인딩된 정보를 바탕으로 DB에서 해당하는 데이터 가져오기
            app.lookup("cmnsinglefileuploadweb1").getFiles();
            
            // 서명첨부파일이 존재하면 서명사진 로드 존재하지 않으면 개인정보수정하기 버튼 visible=true
            var hasSignYn = dmSearch.getValue("ATCMFL_CNT");
            console.log(hasSignYn);
            var layoutgrp2 = app.lookup('grp2').getLayout(); //2개의 구획이 있음 - 사진/개인정보수정버튼
            if(hasSignYn=='1'){
                layoutgrp2.setColumnVisible(0, true);
                layoutgrp2.setColumnVisible(1, false);
                
            }else{
                layoutgrp2.setColumnVisible(0, false);
                layoutgrp2.setColumnVisible(1, true);
            }
						
            app.lookup("grpData").redraw();
			app.lookup("grd1").clearSelection();
            app.lookup("txa1").focus();
            
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(param){
	
	// 저장 서브미션 호출
	util.Submit.send(app, param+"", function(pbSuccess){
		if(pbSuccess){
			app.lookup('dmSearch').clear();
			app.lookup("cmnsinglefileuploadweb1").removeAllFiles();
			app.lookup("cmnimageviewer1").removeAllViewImage();
			app.lookup("dmDeleteIdx").clear();
			
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    var param = "";
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "회원정보수정" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
//        /*
//         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
//         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
//         */        
//        /**@type cpr.controls.Dialog*/
//        var dialog = e.control;
//        var returnValue = dialog.returnValue;
//        
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */        
//        if(!ValueUtil.isNull(returnValue)){
//            
//        }
            
    }, param);
    
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
//	var loginName = util.Auth.getUserInfo(app,"USER_NM");
//	
//	var subMidName = loginName.substring(1, loginName.length-1);
//	var subMidNmCnt = loginName.length - 2;
//	var MaskingCh = '*';
//	for(var i = 1 ; i < subMidNmCnt ; i++) MaskingCh = MaskingCh.concat("*");
//	loginName = loginName.replace(subMidName, MaskingCh);
//	
//	app.lookup('optLoginNm').value = loginName; 
//	
//	var deptName = util.Auth.getUserInfo(app,"DEPT_NM");
//	app.lookup('opt10').value = deptName;
//	
//	app.lookup("dti1").value = moment().format("YYYYMMDD");

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        doList();
    });
	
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
        
        if (dialog.returnValue != null ) {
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
 * "등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
	var btn4 = e.control;

    // 유효성 Check
    if(!util.validate(app, "txa1")) return false;   // 변경사유 
    if(!util.validate(app, "dti2")) return false;   // 변경일
    if(!util.validate(app, "searchinputAddr2")) return false;   // 우편주소
    if(!util.validate(app, "ipbZipno2")) return false;   // 우편번호
    if(!util.validate(app, "ipbAddrDetail2")) return false;   // 상세주소
    
	doSave('subInsert');
}

/*
 * "취소" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var vcSelectIdx = app.lookup("grd1").getSelectedRowIndex();
    console.log(vcSelectIdx);
    
    var vcRowData = app.lookup("dsList").getRowData(vcSelectIdx);
    console.log(vcRowData);
    
    var vcHmtrcIdx = app.lookup("dsList").getValue(vcSelectIdx, "INDEX_SN");
    console.log(vcHmtrcIdx);
    
	util.Msg.confirm(app, "취소 하시겠습니까?", null, function(){
	    
    	app.lookup('dmDeleteIdx').setValue('HMTRC_SN', vcHmtrcIdx);
    	    	
    	doSave('subDelete');		
	}, function(){
	    return;
		
	}, "취소 안내");
}

/*
 * "개인정보 수정하기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	//openDetailPopup();
	util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "회원정보수정", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
          if (typeof pcEmb.isFloated == "function") {
              pcEmb.ready(function() {
                  pcEmb.setAppProperties({
                      "type": "CREATE"
                  });
              })
          } else {
              pcEmb.setAppProperties({
                  "type": "CREATE"
              });
          }
      });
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
 * value-change 발생시 다음 컨트롤로 focus 이동 function
 */
function onCtrlValueChange(e){
    var vsCtrl = e.control;
    
    console.log(vsCtrl);
    console.log(vsCtrl.value);
    console.log(vsCtrl.id);
    
    vsCtrl.focusNext();

}
